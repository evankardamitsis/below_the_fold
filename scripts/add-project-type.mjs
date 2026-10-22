#!/usr/bin/env node
/**
 * One-off Contentful migration for the "project" content type.
 *
 * What it does:
 *   1. Adds fields "projectType" (Project type), "platform" (Platform) and
 *      "featured" (Featured) if they are missing, then publishes the content type.
 *   2. Sets editor widgets: projectType and platform as dropdowns, featured as boolean.
 *   3. Backfills projectType = "E-commerce" on every non-archived project entry
 *      that has no value. Published entries with no pending draft changes are re-published.
 *   4. If every entry now has a valid projectType, makes the field required and publishes.
 *
 * Usage (run from the repo root on your Mac):
 *   node scripts/add-project-type.mjs --dry-run   # log planned changes, write nothing
 *   node scripts/add-project-type.mjs             # apply changes
 *
 * Config (read from .env.local, falling back to process.env):
 *   CONTENTFUL_SPACE_ID            required
 *   CONTENTFUL_MANAGEMENT_TOKEN    required, create one at Contentful > Settings > CMA tokens
 *   CONTENTFUL_ENVIRONMENT         optional, defaults to "master"
 *
 * The script is idempotent: re-running it skips anything already in place.
 * Rate limits (HTTP 429) are retried by the contentful-management SDK.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import contentfulManagement from 'contentful-management';

const { createClient } = contentfulManagement;

const CONTENT_TYPE_ID = 'project';
const DEFAULT_ENVIRONMENT = 'master';
const BACKFILL_VALUE = 'E-commerce';
const PROJECT_TYPES = ['E-commerce', 'Website'];
const PLATFORMS = ['Shopify', 'WooCommerce', 'WordPress', 'Webflow', 'Next.js', 'Custom'];
const WIDGETS = [
  { fieldId: 'projectType', widgetId: 'dropdown' },
  { fieldId: 'platform', widgetId: 'dropdown' },
  { fieldId: 'featured', widgetId: 'boolean' },
];
const PAGE_SIZE = 100;

const DRY_RUN = process.argv.includes('--dry-run');
const TAG = DRY_RUN ? '[dry-run] ' : '';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENV_FILE = path.resolve(__dirname, '..', '.env.local');

const log = (msg = '') => console.log(msg);

function parseEnvFile(file) {
  const out = {};
  if (!fs.existsSync(file)) return out;
  for (const rawLine of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const match = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    out[match[1]] = value;
  }
  return out;
}

const fileEnv = parseEnvFile(ENV_FILE);
const spaceId = process.env.CONTENTFUL_SPACE_ID || fileEnv.CONTENTFUL_SPACE_ID;
const managementToken = process.env.CONTENTFUL_MANAGEMENT_TOKEN || fileEnv.CONTENTFUL_MANAGEMENT_TOKEN;
const environmentId = process.env.CONTENTFUL_ENVIRONMENT || fileEnv.CONTENTFUL_ENVIRONMENT || DEFAULT_ENVIRONMENT;

if (!managementToken) {
  console.error(
    [
      'Missing CONTENTFUL_MANAGEMENT_TOKEN.',
      'Create a Content Management API (CMA) token in Contentful: Settings > CMA tokens > Create personal access token.',
      'Then add CONTENTFUL_MANAGEMENT_TOKEN=... to .env.local, or export it in your shell.',
      'Note: CONTENTFUL_ACCESS_TOKEN is the delivery token and cannot be used here.',
    ].join('\n'),
  );
  process.exit(1);
}
if (!spaceId) {
  console.error('Missing CONTENTFUL_SPACE_ID. Add it to .env.local or export it in your shell.');
  process.exit(1);
}

function localized(field, locale) {
  return field && typeof field === 'object' ? field[locale] : undefined;
}

function isBlank(value) {
  return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
}

function titleOf(entry, locale) {
  const title = entry.fields?.title;
  if (!title) return `(untitled ${entry.sys.id})`;
  if (typeof title === 'string') return title;
  return title[locale] ?? Object.values(title)[0] ?? `(untitled ${entry.sys.id})`;
}

function describeError(err) {
  let message = err?.message || String(err);
  try {
    const parsed = JSON.parse(message);
    if (parsed && typeof parsed === 'object') {
      const parts = [parsed.status, parsed.statusText, parsed.message].filter(Boolean);
      if (parsed.details) parts.push(JSON.stringify(parsed.details));
      if (parts.length) message = parts.join(' | ');
    }
  } catch {
    // Not a JSON error body; keep the raw message.
  }
  return message;
}

function desiredFields(defaultLocale) {
  return [
    {
      id: 'projectType',
      name: 'Project type',
      type: 'Symbol',
      localized: false,
      required: false,
      disabled: false,
      omitted: false,
      validations: [{ in: PROJECT_TYPES }],
      defaultValue: { [defaultLocale]: BACKFILL_VALUE },
    },
    {
      id: 'platform',
      name: 'Platform',
      type: 'Symbol',
      localized: false,
      required: false,
      disabled: false,
      omitted: false,
      validations: [{ in: PLATFORMS }],
    },
    {
      id: 'featured',
      name: 'Featured',
      type: 'Boolean',
      localized: false,
      required: false,
      disabled: false,
      omitted: false,
      validations: [],
      defaultValue: { [defaultLocale]: false },
    },
  ];
}

async function ensureContentTypeFields(env, defaultLocale) {
  let ct = await env.getContentType(CONTENT_TYPE_ID);
  const desired = desiredFields(defaultLocale);

  for (const def of desired) {
    const existing = ct.fields.find((f) => f.id === def.id);
    if (existing && existing.type !== def.type) {
      log(`  warning: field "${def.id}" exists with type ${existing.type}, expected ${def.type}; leaving it alone`);
    } else if (existing) {
      log(`  field "${def.id}" already present`);
    }
  }

  const missing = desired.filter((d) => !ct.fields.some((f) => f.id === d.id));
  if (missing.length === 0) return ct;

  log(`  ${TAG}adding fields: ${missing.map((f) => f.id).join(', ')}`);
  for (const def of missing) ct.fields.push(def);
  if (DRY_RUN) return ct;

  const updated = await ct.update();
  ct = await updated.publish();
  log('  content type updated and published');
  return ct;
}

async function ensureEditorWidgets(env) {
  const ei = await env.getEditorInterfaceForContentType(CONTENT_TYPE_ID);
  if (!Array.isArray(ei.controls)) ei.controls = [];
  let changed = false;

  for (const want of WIDGETS) {
    const control = ei.controls.find((c) => c.fieldId === want.fieldId);
    if (control && control.widgetId === want.widgetId) {
      log(`  ${want.fieldId}: widget already "${want.widgetId}"`);
      continue;
    }
    if (control) {
      log(`  ${TAG}${want.fieldId}: widget "${control.widgetId ?? 'default'}" -> "${want.widgetId}"`);
      control.widgetId = want.widgetId;
      control.widgetNamespace = 'builtin';
    } else {
      log(`  ${TAG}${want.fieldId}: adding widget "${want.widgetId}"`);
      ei.controls.push({ fieldId: want.fieldId, widgetId: want.widgetId, widgetNamespace: 'builtin' });
    }
    changed = true;
  }

  if (changed && !DRY_RUN) {
    await ei.update();
    log('  editor interface updated');
  }
}

async function fetchProjectEntries(env) {
  const all = [];
  let skip = 0;
  let total = Infinity;
  while (skip < total) {
    const page = await env.getEntries({
      content_type: CONTENT_TYPE_ID,
      skip,
      limit: PAGE_SIZE,
      order: 'sys.createdAt',
    });
    total = page.total;
    if (page.items.length === 0) break;
    all.push(...page.items);
    skip += page.items.length;
  }
  return all.filter((entry) => !entry.sys.archivedVersion);
}

async function backfill(entries, defaultLocale) {
  const resolved = new Map();
  const failures = [];
  const counts = { set: 0, skipped: 0 };

  for (const entry of entries) {
    const id = entry.sys.id;
    const title = titleOf(entry, defaultLocale);
    const current = localized(entry.fields.projectType, defaultLocale);

    if (!isBlank(current)) {
      resolved.set(id, current);
      counts.skipped++;
      log(`  ${TAG}skip       ${title} (${id}): projectType already "${current}"`);
      continue;
    }

    // Decide before mutating: only a published entry with no pending draft is re-published.
    const publishAfter = entry.isPublished() && !entry.isUpdated();
    const action = publishAfter
      ? 'set and re-publish'
      : entry.isPublished()
        ? 'set draft only (published entry has pending draft changes)'
        : 'set draft only (not published)';

    if (DRY_RUN) {
      log(`  ${TAG}would set  ${title} (${id}): ${action}`);
      resolved.set(id, BACKFILL_VALUE);
      counts.set++;
      continue;
    }

    try {
      entry.fields.projectType = { ...(entry.fields.projectType || {}), [defaultLocale]: BACKFILL_VALUE };
      const saved = await entry.update();
      if (publishAfter) await saved.publish();
      resolved.set(id, BACKFILL_VALUE);
      counts.set++;
      log(`  set       ${title} (${id}): ${action}`);
    } catch (err) {
      const message = describeError(err);
      failures.push({ id, title, message });
      log(`  FAILED    ${title} (${id}): ${message}`);
    }
  }

  return { resolved, failures, counts };
}

async function makeRequiredIfComplete(ct, entries, resolved, failures, defaultLocale) {
  const field = ct.fields.find((f) => f.id === 'projectType');
  if (!field) {
    log('  projectType field not found; skipping required step');
    return;
  }
  if (field.required) {
    log('  projectType is already required');
    return;
  }
  if (failures.length > 0) {
    log(`  not making projectType required: ${failures.length} entries failed to backfill`);
    return;
  }

  const unresolved = entries.filter((e) => !PROJECT_TYPES.includes(resolved.get(e.sys.id)));
  if (unresolved.length > 0) {
    log(`  not making projectType required: ${unresolved.length} entries lack a valid value:`);
    for (const e of unresolved) {
      log(`    - ${titleOf(e, defaultLocale)} (${e.sys.id}) value=${JSON.stringify(localized(e.fields.projectType, defaultLocale) ?? null)}`);
    }
    return;
  }

  field.required = true;
  if (DRY_RUN) {
    log('  would make projectType required and publish the content type');
    return;
  }
  const updated = await ct.update();
  await updated.publish();
  log('  projectType is now required; content type published');
}

async function main() {
  log(`${TAG}Contentful migration: content type "${CONTENT_TYPE_ID}", environment "${environmentId}"`);
  if (DRY_RUN) log('Dry run: nothing will be written.');

  try {
    const client = createClient({ accessToken: managementToken });
    const space = await client.getSpace(spaceId);
    const env = await space.getEnvironment(environmentId);

    const locales = await env.getLocales();
    const defaultLocale = (locales.items.find((l) => l.default) || {}).code || 'en-US';
    log(`Default locale: ${defaultLocale}`);

    log('\n1. Content type fields');
    const ct = await ensureContentTypeFields(env, defaultLocale);

    log('\n2. Editor widgets');
    await ensureEditorWidgets(env);

    log('\n3. Backfill projectType');
    const entries = await fetchProjectEntries(env);
    log(`  found ${entries.length} non-archived project entries`);
    const { resolved, failures, counts } = await backfill(entries, defaultLocale);

    log('\n4. Make projectType required');
    await makeRequiredIfComplete(ct, entries, resolved, failures, defaultLocale);

    log(
      `\nSummary${DRY_RUN ? ' (dry run, nothing written)' : ''}: ` +
        `set=${counts.set} skipped=${counts.skipped} failed=${failures.length}`,
    );
    if (failures.length > 0) {
      log('Failed entries:');
      for (const f of failures) log(`  - ${f.title} (${f.id}): ${f.message}`);
      process.exitCode = 1;
    }
  } catch (err) {
    console.error(`\nMigration aborted: ${describeError(err)}`);
    process.exitCode = 1;
  }
}

main();

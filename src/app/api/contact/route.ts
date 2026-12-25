import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { CONTACT_EMAIL } from '@/lib/site'

const resend = new Resend(process.env.RESEND_API_KEY)

// hello@ is an alias and enquiries sent to it bounced, so deliver to the real mailbox
const ENQUIRY_INBOX = 'kardamitsis.e@belowthefold.gr'

const FALLBACK = `Please email us at ${CONTACT_EMAIL} instead.`

interface Enquiry {
    firstName: string
    lastName: string
    workEmail: string
    company: string
    service: string
    platform: string
    country: string
    phone: string
    description: string
}

async function verifyRecaptcha(token: string) {
    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            secret: process.env.RECAPTCHA_SECRET_KEY ?? '',
            response: token,
        }),
    })

    const data = await response.json()
    const isValid = data.success && data.score >= 0.5 // Adjust threshold as needed
    if (!isValid) {
        console.error('Contact form reCAPTCHA rejected:', { score: data.score, errors: data['error-codes'] })
    }
    return isValid
}

function escapeHtml(value: string) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
}

// Keeps only the expected fields, as trimmed single-value strings
function parseEnquiry(body: Record<string, unknown>): Enquiry {
    const text = (key: keyof Enquiry) => {
        const value = body[key]
        return typeof value === 'string' ? value.trim().slice(0, 5000) : ''
    }
    return {
        firstName: text('firstName'),
        lastName: text('lastName'),
        workEmail: text('workEmail'),
        company: text('company'),
        service: text('service'),
        platform: text('platform'),
        country: text('country'),
        phone: text('phone'),
        description: text('description'),
    }
}

export async function POST(req: Request) {
    try {
        const { recaptchaToken, ...body } = await req.json()
        const enquiry = parseEnquiry(body)

        if (!enquiry.firstName || !enquiry.description || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.workEmail)) {
            return NextResponse.json(
                { error: 'Please fill in your name, a valid email address and what you need.' },
                { status: 400 }
            )
        }

        const isValid = await verifyRecaptcha(typeof recaptchaToken === 'string' ? recaptchaToken : '')
        if (!isValid) {
            return NextResponse.json(
                { error: `We could not confirm this was sent by a person. ${FALLBACK}` },
                { status: 400 }
            )
        }

        const name = [enquiry.firstName, enquiry.lastName].filter(Boolean).join(' ')
        const rows: [string, string][] = [
            ['Name', name],
            ['Email', enquiry.workEmail],
            ['Company', enquiry.company],
            ['Needs', enquiry.service],
            ['Current website or platform', enquiry.platform],
            ['Country', enquiry.country],
            ['Phone', enquiry.phone],
        ]

        const { error } = await resend.emails.send({
            from: `Below The Fold <${CONTACT_EMAIL}>`,
            to: [ENQUIRY_INBOX],
            replyTo: enquiry.workEmail,
            subject: `New enquiry: ${[enquiry.company || name, enquiry.service].filter(Boolean).join(' - ')}`.replace(/[\r\n]+/g, ' '),
            html: `
                <h2>New enquiry from the website</h2>
                ${rows.map(([label, value]) => `<p><strong>${label}:</strong> ${escapeHtml(value) || 'Not specified'}</p>`).join('')}
                <h3>What they need</h3>
                <p>${escapeHtml(enquiry.description).replace(/\n/g, '<br>')}</p>
            `,
        })

        if (error) {
            // Without this log a broken Resend key or domain loses enquiries unnoticed
            console.error('Contact form email was not sent:', error)
            return NextResponse.json({ error: `Your message could not be sent. ${FALLBACK}` }, { status: 502 })
        }

        return NextResponse.json({ message: 'Email sent successfully' })
    } catch (error) {
        console.error('Contact form error:', error)
        return NextResponse.json({ error: `Your message could not be sent. ${FALLBACK}` }, { status: 500 })
    }
}

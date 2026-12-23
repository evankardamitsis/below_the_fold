import type { MetadataRoute } from 'next'
import { getProjects } from '@/lib/contentful'
import { getAllBlogPosts } from '@/lib/contentful/blog'
import { SITE_URL } from '@/lib/site'

// Match the pages, so new projects and posts appear without a rebuild
export const revalidate = 60

const STATIC_PATHS = ['', '/services', '/works', '/pricing', '/process', '/blog', '/contact', '/privacy']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [projects, posts] = await Promise.all([getProjects(), getAllBlogPosts()])

    return [
        ...STATIC_PATHS.map(path => ({ url: `${SITE_URL}${path}` })),
        ...projects.map(project => ({
            url: `${SITE_URL}/works/${project.slug}`,
            lastModified: project.updatedAt,
        })),
        ...posts.map(post => ({ url: `${SITE_URL}/blog/${post.slug}` })),
    ]
}

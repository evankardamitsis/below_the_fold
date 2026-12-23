import type { Metadata } from 'next'

// The apex domain redirects to www, so canonical and sitemap URLs must use www.
export const SITE_URL = 'https://www.belowthefold.gr'
export const SITE_NAME = 'Below The Fold'

export const CONTACT_EMAIL = 'hello@belowthefold.gr'
export const CONTACT_PHONE = {
    label: '+30 210 804 5591',
    href: 'tel:+302108045591',
}

interface PageMetadataOptions {
    title: string
    description: string
    path: string
    image?: string
}

// Gives each page its own title, description and canonical URL.
export function pageMetadata({
    title,
    description,
    path,
    image = '/images/og-image.png',
}: PageMetadataOptions): Metadata {
    return {
        title,
        description,
        alternates: { canonical: path },
        openGraph: {
            type: 'website',
            locale: 'en_US',
            siteName: SITE_NAME,
            url: path,
            title,
            description,
            images: [{ url: image }],
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: [image],
        },
    }
}

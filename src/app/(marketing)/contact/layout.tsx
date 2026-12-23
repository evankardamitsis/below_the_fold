import { pageMetadata } from '@/lib/site'

// The page itself is a client component, so its metadata lives here.
export const metadata = pageMetadata({
    title: 'Contact | Below The Fold',
    description: 'Tell us about your e-shop, website, marketing or ongoing support needs, or book a free 30-minute call with Below The Fold.',
    path: '/contact',
})

export default function ContactLayout({ children }: { children: React.ReactNode }) {
    return children
}

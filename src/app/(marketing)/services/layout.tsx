import { pageMetadata } from '@/lib/site'

// The page itself is a client component, so its metadata lives here.
export const metadata = pageMetadata({
    title: 'Shopify, Web Design & Digital Marketing Services | Below The Fold',
    description: 'Shopify design and development, Google and Meta ads, email marketing, conversion optimization and monthly support from one team.',
    path: '/services',
})

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
    return children
}

import { pageMetadata } from '@/lib/site'

// The page itself is a client component, so its metadata lives here.
export const metadata = pageMetadata({
    title: 'Pricing: Shopify Projects & Monthly Retainers | Below The Fold',
    description: 'Guide prices for Shopify stores, monthly marketing and support retainers, and add-on services such as Klaviyo flows and landing pages.',
    path: '/pricing',
})

export default function PricingLayout({ children }: { children: React.ReactNode }) {
    return children
}

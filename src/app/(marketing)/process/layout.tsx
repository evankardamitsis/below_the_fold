import { pageMetadata } from '@/lib/site'

// The page itself is a client component, so its metadata lives here.
export const metadata = pageMetadata({
    title: 'How We Work: From Concept to Launch in 6 Weeks | Below The Fold',
    description: 'See how we plan, design, build and launch a Shopify store in six weeks, and what you receive at each step.',
    path: '/process',
})

export default function ProcessLayout({ children }: { children: React.ReactNode }) {
    return children
}

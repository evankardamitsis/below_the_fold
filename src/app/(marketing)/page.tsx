
import { ProjectsSection } from '@/components/sections/projects-section'
import { ProjectsSectionServer } from '@/components/sections/projects-section-server'
import { ServicesSection } from '@/components/sections/services-section'
import { HowWeWorkSection } from '@/components/sections/how-we-work-section'
import { OurClientsSection } from '@/components/sections/our-clients-section'
import { BlogPostsSectionClient } from '@/components/sections/blog-posts-section-client'
import { BlogPostsSectionServer } from '@/components/sections/blog-posts-section-server'
import { MarketingHero } from '@/components/@shared/hero'
import { ShortPitch } from '@/components/sections/partner-section'
import { RetainersSection } from '@/components/sections/retainers-section'
import { pageMetadata } from '@/lib/site'

// Re-fetch Contentful data at most every 60s so new projects/posts appear without a rebuild
export const revalidate = 60

export const metadata = pageMetadata({
    title: 'Below The Fold | Shopify, Web Design & Digital Marketing Agency',
    description: 'We design and build Shopify stores and websites, then grow them with paid ads, email marketing and monthly support.',
    path: '/',
})

export default async function HomePage() {
    const projects = await ProjectsSectionServer()
    const posts = await BlogPostsSectionServer()

    return (
        <main>
            <MarketingHero />
            <ShortPitch />
            <ProjectsSection projects={projects} />
            <ServicesSection />
            <RetainersSection />
            <HowWeWorkSection />
            <OurClientsSection />
            <BlogPostsSectionClient posts={posts} />
        </main>
    )
} 
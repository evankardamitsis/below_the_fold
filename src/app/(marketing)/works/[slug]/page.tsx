import { getProjectBySlug } from '@/lib/contentful'
import { ProjectPageClient } from '@/components/project-page-client'
import { pageMetadata } from '@/lib/site'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

export const revalidate = 60

interface PageProps {
    params: Promise<{
        slug: string
    }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params
    const project = await getProjectBySlug(slug)
    if (!project) return { title: 'Project not found | Below The Fold' }

    return pageMetadata({
        title: `${project.title} | Our Work | Below The Fold`,
        description: project.description,
        path: `/works/${project.slug}`,
        image: project.heroImage ? `${project.heroImage.url}?w=1200&h=630&fit=fill&fm=jpg&q=80` : undefined,
    })
}

export default async function ProjectPage({ params }: PageProps) {
    const { slug } = await params
    const project = await getProjectBySlug(slug)

    if (!project) notFound()

    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-white mb-4">Loading...</h1>
                    <p className="text-white/60">Please wait</p>
                </div>
            </div>
        }>
            <ProjectPageClient project={project} />
        </Suspense>
    )
} 
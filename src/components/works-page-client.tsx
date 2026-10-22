'use client'

import { ProjectCard } from '@/components/cards/project-card'
import { Project, ProjectType } from '@/types/project'
import { motion } from 'framer-motion'
import { Suspense, useMemo } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ProjectBanner } from '@/components/ui/project-banner'
import { CloudinaryVideo } from '@/components/ui/cloudinary-video'

interface WorksPageClientProps {
    projects: Project[]
}

type WorksFilter = 'all' | 'ecommerce' | 'websites'

const FILTER_COPY: Record<WorksFilter, string> = {
    all: 'Explore our portfolio of e-commerce stores and websites, built to look beautiful and perform even better.',
    ecommerce: 'Explore our portfolio of successful e-commerce projects, showcasing our expertise in creating beautiful and functional online stores.',
    websites: "Explore the websites we've designed and built for brands, businesses and events, crafted to look sharp and convert visitors.",
}

const FILTER_LABELS: Record<WorksFilter, string> = {
    all: 'All',
    ecommerce: 'E-commerce',
    websites: 'Websites',
}

const FILTER_TYPE: Record<Exclude<WorksFilter, 'all'>, ProjectType> = {
    ecommerce: 'ecommerce',
    websites: 'website',
}

function parseFilter(value: string | null | undefined): WorksFilter {
    if (value === 'ecommerce') return 'ecommerce'
    if (value === 'websites' || value === 'website') return 'websites'
    return 'all'
}

// Reads the filter from the URL. Wrapped in Suspense so the page can stay static (ISR).
export function WorksPageClient({ projects }: WorksPageClientProps) {
    return (
        <Suspense fallback={<WorksView projects={projects} activeFilter="all" />}>
            <WorksPageWithParams projects={projects} />
        </Suspense>
    )
}

function WorksPageWithParams({ projects }: WorksPageClientProps) {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const activeFilter = parseFilter(searchParams.get('type'))

    const handleSelect = (filter: WorksFilter) => {
        const params = new URLSearchParams(searchParams.toString())
        if (filter === 'all') params.delete('type')
        else params.set('type', filter)
        const query = params.toString()
        router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
    }

    return <WorksView projects={projects} activeFilter={activeFilter} onSelect={handleSelect} />
}

interface WorksViewProps {
    projects: Project[]
    activeFilter: WorksFilter
    onSelect?: (filter: WorksFilter) => void
}

function WorksView({ projects, activeFilter, onSelect }: WorksViewProps) {
    const counts = useMemo(() => {
        const ecommerce = projects.filter(p => p.projectType === 'ecommerce').length
        const websites = projects.filter(p => p.projectType === 'website').length
        return { all: projects.length, ecommerce, websites }
    }, [projects])

    // Hide tabs with no projects; hide the bar entirely if only one type exists
    const visibleTabs = (['all', 'ecommerce', 'websites'] as WorksFilter[]).filter(
        f => f === 'all' || counts[f] > 0
    )
    const showTabs = counts.ecommerce > 0 && counts.websites > 0

    // If the URL asks for a type that is hidden or empty, fall back to showing everything
    const effectiveFilter: WorksFilter = showTabs || activeFilter === 'all' ? activeFilter : 'all'
    const filteredProjects =
        effectiveFilter === 'all'
            ? projects
            : projects.filter(p => p.projectType === FILTER_TYPE[effectiveFilter])

    return (
        <div className="min-h-screen bg-page-background text-black">
            {/* Hero Section */}
            <section className="relative min-h-[80vh] md:min-h-screen bg-neutral-900 overflow-hidden">
                {/* Video Background */}
                <div className="absolute inset-0 w-full h-full overflow-hidden">
                    <CloudinaryVideo
                        publicId={process.env.NEXT_PUBLIC_WORKS_VIDEO_ID!}
                        className="w-full h-full object-cover"
                    />
                </div>

                {/* Content */}
                <div className="relative z-10 mx-auto max-w-[1620px] px-4 sm:px-6 md:px-8 h-full min-h-[80vh] md:min-h-screen flex flex-col justify-end md:justify-start pt-24 sm:pt-32 md:pt-48 pb-12 md:pb-0">
                    {/* Content Card */}
                    <div className="bg-neutral-900/30 backdrop-blur-sm rounded-xl lg:rounded-2xl p-6 sm:p-8 md:p-12 w-full sm:max-w-[90%]">
                        <motion.p
                            className="text-white/80 text-xs sm:text-sm font-medium mb-4 sm:mb-6 uppercase tracking-wider"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            Our Work
                        </motion.p>

                        <motion.h1
                            className="text-[1.75rem] sm:text-[2rem] md:text-[3.5rem] lg:text-[4.5rem] leading-[1.1] font-bold text-white/90 max-w-full sm:max-w-[90%] md:max-w-[80%]"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                        >
                            Featured Projects
                        </motion.h1>

                        <motion.p
                            className="text-white/80 text-base sm:text-lg lg:text-xl max-w-full sm:max-w-[90%] md:max-w-[600px] mt-4 sm:mt-6"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                        >
                            {FILTER_COPY[effectiveFilter]}
                        </motion.p>
                    </div>
                </div>
            </section>

            {/* Projects Grid */}
            <section className="py-16 sm:py-20 md:py-24">
                <div className="mx-auto max-w-[1620px] px-4 sm:px-6 md:px-8">
                    {showTabs && (
                        <div
                            role="tablist"
                            aria-label="Filter projects by type"
                            className="flex flex-wrap gap-2 mb-10 sm:mb-12"
                        >
                            {visibleTabs.map(filter => {
                                const selected = effectiveFilter === filter
                                return (
                                    <button
                                        key={filter}
                                        type="button"
                                        role="tab"
                                        aria-selected={selected}
                                        onClick={() => onSelect?.(filter)}
                                        className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-[13px] font-bold uppercase tracking-wide transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 ${
                                            selected
                                                ? 'bg-neutral-900 text-white'
                                                : 'bg-neutral-900/5 text-neutral-900/60 hover:bg-neutral-900/10 hover:text-neutral-900'
                                        }`}
                                    >
                                        {FILTER_LABELS[filter]}
                                        <span className={selected ? 'text-white/60' : 'text-neutral-900/40'}>
                                            {counts[filter]}
                                        </span>
                                    </button>
                                )
                            })}
                        </div>
                    )}

                    {filteredProjects.length === 0 && (
                        <p className="text-neutral-900/60 text-center py-16">
                            No projects in this category yet. Check back soon.
                        </p>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                        {filteredProjects.map((project, index) => (
                            <ProjectCard
                                key={project.id}
                                title={project.title}
                                description={project.description}
                                image={project.heroImage?.url || ''}
                                clientLogo={project.clientLogo?.url || null}
                                category={project.services.slice(0, 2).map(service => service.name).join(' • ')}
                                tags={project.services.map(service => service.name)}
                                href={`/works/${project.slug}`}
                                index={index}
                                projectType={project.projectType}
                                platform={project.platform}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* Project Banner */}
            <div className="mx-auto max-w-[1620px] px-4 sm:px-6 md:px-8">
                <ProjectBanner className="my-16 sm:my-20 md:my-24" />
            </div>
        </div>
    )
} 
import Link from 'next/link'
import { MONTHLY_PACKAGES } from '@/constants/packages'

// Monthly packages overview. Full details live on /pricing#monthly.
export function RetainersSection() {
    return (
        <section className="py-24 bg-page-lighter">
            <div className="mx-auto max-w-[1620px] px-4 sm:px-6 md:px-8">
                <div className="mb-16">
                    <h2 className="text-[2rem] font-bold mb-4 text-neutral-900">MONTHLY RETAINERS</h2>
                    <p className="text-neutral-600 text-[14px] lg:text-[15px] leading-relaxed tracking-wide font-medium uppercase w-full lg:max-w-[550px]">
                        Already have a store or website? We can look after it, market it and improve it every month.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                    {MONTHLY_PACKAGES.map(pkg => (
                        <Link
                            key={pkg.name}
                            href="/pricing#monthly"
                            className="group flex flex-col bg-white rounded-xl p-6 sm:p-8 hover:bg-neutral-900 transition-colors duration-300"
                        >
                            <span className="text-xs font-medium uppercase tracking-wide text-neutral-500 group-hover:text-white/60 transition-colors duration-300">
                                {pkg.tag}
                            </span>
                            <h3 className="mt-3 text-2xl font-bold text-neutral-900 group-hover:text-white transition-colors duration-300">
                                {pkg.name}
                            </h3>
                            <p className="mt-4 mb-8 text-[15px] leading-relaxed text-neutral-600 group-hover:text-white/80 transition-colors duration-300">
                                {pkg.summary}
                            </p>
                            <p className="mt-auto text-neutral-900 group-hover:text-white transition-colors duration-300">
                                <span className="text-2xl font-bold">€{pkg.price}</span>{' '}
                                <span className="text-sm">{pkg.description}</span>
                            </p>
                        </Link>
                    ))}
                </div>

                <div className="mt-12 flex flex-col sm:flex-row gap-4">
                    <Link
                        href="/contact?service=retainer"
                        className="inline-flex items-center justify-center px-6 h-12 bg-neutral-900 text-white rounded text-[15px] font-medium hover:bg-neutral-800 transition-colors duration-300"
                    >
                        Ask about a retainer
                    </Link>
                    <Link
                        href="/pricing#monthly"
                        className="inline-flex items-center justify-center px-6 h-12 border border-black/20 text-neutral-900 rounded text-[15px] font-medium hover:bg-black/5 transition-colors duration-300"
                    >
                        See what&apos;s included
                    </Link>
                </div>
            </div>
        </section>
    )
}

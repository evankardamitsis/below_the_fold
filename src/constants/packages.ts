export interface MonthlyPackage {
    name: string
    subtitle: string
    tag: string
    price: string
    description: string
    summary: string
    features: string[]
    gradient: string
}

export const MONTHLY_PACKAGES: MonthlyPackage[] = [
    {
        name: 'Main Retainer',
        subtitle: 'Worry-free ',
        tag: 'Tech Support',
        price: '1.2k+',
        description: 'per month',
        summary: 'Store maintenance, design and development tweaks, content uploads and priority support.',
        features: [
            'Store maintenance & monitoring',
            'Theme/app tweaks (up to 8hrs)',
            'Product/content uploads & adjustments',
            'Minor UX/UI tweaks (up to 8hrs)',
            'Priority troubleshooting & tech support',
            'Dedicated Slack channel for communication',
            'More hours = lower rate'
        ],
        gradient: 'from-neutral-900 to-neutral-800'
    },
    {
        name: 'Retention Engine',
        subtitle: 'Scale your reach',
        tag: 'Managed Growth',
        price: '2k+',
        description: 'per month (min. 3 months)',
        summary: 'Klaviyo campaigns, paid ads strategy for Meta, Google and TikTok, and a monthly growth report.',
        features: [
            'Klaviyo campaign management (up to 2 campaigns/month)',
            'Campaign planning for product drops, sales, launches (1 campaign/month)',
            'Monthly paid ads strategy & creative guidance (Meta, Google, TikTok)',
            'Audience segmentation & list growth strategy (Klaviyo)',
            'Loyalty program optimization (if applicable)',
            'Monthly analytics & growth report',
            'Ongoing dev/design tweaks (up to 20 hours/month)',
            'Monthly strategy session',
            'Priority Slack/Email support',
            'Dedicated Slack channel for communication',
        ],
        gradient: 'from-neutral-900 to-neutral-800'
    },
    {
        name: 'Revenue Booster',
        subtitle: '360° dedicated team',
        tag: 'Popular',
        price: '2.8k+',
        description: 'per month (custom scope)',
        summary: 'A new landing page every month, up to four Klaviyo campaigns, paid ads strategy and funnel analysis.',
        features: [
            'Monthly landing page design & development (1 per month)',
            'Klaviyo campaign management (up to 4 campaigns/month)',
            'Campaign planning for product drops, sales, launches (2 campaigns/month)',
            'Monthly paid ads strategy & creative guidance (Meta, Google, TikTok)',
            'Product page enhancements (bundles, upsells, cross-sells)',
            'Monthly funnel & performance analysis',
            'Ongoing dev/design tweaks (up to 30 hours/month)',
            'Monthly strategy call',
            'Priority Slack/Email support',
            'Dedicated Slack channel for communication',
        ],
        gradient: 'from-neutral-900 to-neutral-800'
    },
]

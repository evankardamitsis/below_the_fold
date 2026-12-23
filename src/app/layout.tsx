import type { Metadata } from "next";
import localFont from 'next/font/local'
import "./globals.css";
import { AnimatedCursor } from '@/components/ui/animated-cursor'
import { Analytics } from "@vercel/analytics/react"
import { ApolloScript } from '@/components/@shared/apollo-script'
import { SilktideConsent } from '@/components/@shared/silktide-consent'
import { GoogleTagManager } from '@/components/@shared/google-tag-manager'
import { GoogleAnalytics } from '@/components/@shared/google-analytics'
import { Hotjar } from '@/components/@shared/hotjar'
import { SITE_URL } from '@/lib/site'

// Satoshi font family
const satoshi = localFont({
    src: '../fonts/Satoshi-Variable.woff2',
    variable: '--font-satoshi',
})

export const metadata: Metadata = {
    title: "Below The Fold | Shopify, Web Design & Digital Marketing Agency",
    description: "We design and build Shopify stores and websites, then grow them with paid ads, email marketing and monthly support.",
    metadataBase: new URL(SITE_URL),
    openGraph: {
        type: 'website',
        locale: 'en_US',
        url: '/',
        siteName: 'Below The Fold',
        title: 'Below The Fold | Shopify, Web Design & Digital Marketing Agency',
        description: 'We design and build Shopify stores and websites, then grow them with paid ads, email marketing and monthly support.',
        images: [
            {
                url: `${SITE_URL}/images/og-image.png`,
                width: 1200,
                height: 630,
                alt: 'Below The Fold',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: "Below The Fold | Shopify, Web Design & Digital Marketing Agency",
        description: "We design and build Shopify stores and websites, then grow them with paid ads, email marketing and monthly support.",
        images: [`${SITE_URL}/images/og-image.png`],
        creator: '@belowthefold',
    },
    icons: {
        icon: [
            {
                url: '/images/btf-favicon.svg',
                type: 'image/svg+xml',
            },
        ],
        apple: [
            {
                url: '/images/btf-favicon.svg',
                type: 'image/svg+xml',
            },
        ],
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    verification: {
        google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <head>
                <GoogleTagManager />
                <GoogleAnalytics />
                <SilktideConsent />
                <ApolloScript />
                <Hotjar />
            </head>
            <body className={`${satoshi.variable} font-sans antialiased`}>
                {children}
                <AnimatedCursor />
                <Analytics />
            </body>
        </html>
    )
}

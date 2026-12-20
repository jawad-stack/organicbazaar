import type React from "react"
import type { Metadata } from "next"
import { Geist } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import Script from "next/script"
import Link from "next/link"
import Image from "next/image"
import { MessageCircle } from "lucide-react"
import { CartIcon } from "@/components/cart-icon"
import { MobileNav } from "@/components/mobile-nav"
import { NewsletterSignup } from "@/components/newsletter-signup"
import { WhatsAppWidget } from "@/components/whatsapp-widget"
import { getWhatsAppUrl, SITE_CONFIG } from "@/lib/site-config"
import { generateOrganizationSchema, generateWebsiteSchema } from "@/lib/seo/structured-data"
import "./globals.css"

const geist = Geist({ subsets: ["latin"], display: "swap" })

export const metadata: Metadata = {
  title: "Organic Bazaar - Pure Pakistani Bilona Desi Ghee & Organic Pantry",
  description:
    "Shop 100% pure Bilona Cow & Buffalo Desi Ghee, raw organic honey, desi eggs, and homemade organic essentials with direct WhatsApp ordering across Pakistan.",
  generator: "Organic Bazaar",
  keywords: [
    "organic bazaar",
    "pure desi ghee pakistan",
    "bilona desi ghee",
    "cow desi ghee",
    "buffalo desi ghee",
    "raw honey pakistan",
    "organic pantry pakistan",
    "achaar",
  ],
  authors: [{ name: "Organic Bazaar" }],
  openGraph: {
    title: "Organic Bazaar - Pure Pakistani Bilona Desi Ghee & Organic Pantry",
    description:
      "Small-batch Bilona Desi Ghee, raw honey, and natural Pakistani kitchen staples ordered directly via WhatsApp.",
    type: "website",
    siteName: "Organic Bazaar",
    locale: "en_PK",
    images: ["/apple-icon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Organic Bazaar - Pure Bilona Desi Ghee & Organic Essentials",
    description: "Discover farm-fresh Pakistani organic staples delivered to your doorstep.",
    images: ["/apple-icon.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      "/favicon.ico",
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-light-32x32.png", media: "(prefers-color-scheme: light)" },
      { url: "/icon-dark-32x32.png", media: "(prefers-color-scheme: dark)" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_METADATA_BASE || SITE_CONFIG.url),
  alternates: {
    canonical: "./",
  },
  other: {
    "geo.region": "PK-PB",
    "geo.placename": "Lahore, Punjab, Pakistan",
  },
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const headerWhatsappHref = getWhatsAppUrl(
    `Assalam-o-Alaikum ${SITE_CONFIG.name}! I would like to place an order.`,
  )

  const orgSchema = generateOrganizationSchema()
  const websiteSchema = generateWebsiteSchema()

  return (
    <html lang="en-PK" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        <meta name="theme-color" content="#6b9a7a" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <Script src="https://www.googletagmanager.com/gtag/js?id=AW-17816832290" strategy="lazyOnload" />
        <Script id="google-ads" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'AW-17816832290');
          `}
        </Script>
      </head>
      <body className={`${geist.className} font-sans antialiased`} suppressHydrationWarning>
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/75 border-b border-border/50">
          <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2.5 hover:opacity-90 transition-opacity duration-200">
              <div className="relative h-9 w-9 overflow-hidden rounded-lg border border-primary/20 bg-primary/5 flex-shrink-0">
                <Image src="/apple-icon.png" alt="Organic Bazaar logo" fill className="object-cover" priority sizes="36px" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-lg font-bold tracking-tight text-foreground">Organic Bazaar</span>
                <span className="text-[10px] font-medium tracking-wider uppercase text-primary">
                  Pure Desi Pantry
                </span>
              </div>
            </Link>

            <div className="hidden md:flex items-center gap-7">
              <Link
                href="/products"
                className="text-sm font-medium text-foreground/75 hover:text-primary transition-colors duration-200"
              >
                Products
              </Link>
              <Link
                href="/about"
                className="text-sm font-medium text-foreground/75 hover:text-primary transition-colors duration-200"
              >
                About
              </Link>
              <Link
                href="/blog"
                className="text-sm font-medium text-foreground/75 hover:text-primary transition-colors duration-200"
              >
                Journal
              </Link>
              <Link
                href="/faq"
                className="text-sm font-medium text-foreground/75 hover:text-primary transition-colors duration-200"
              >
                FAQ
              </Link>
              <Link
                href="/contact"
                className="text-sm font-medium text-foreground/75 hover:text-primary transition-colors duration-200"
              >
                Contact
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={headerWhatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#15803d] hover:bg-[#166534] text-white px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                {SITE_CONFIG.whatsappDisplay}
              </a>
              <CartIcon />
              <MobileNav />
            </div>
          </nav>
        </header>

        {children}

        <footer className="bg-gradient-to-b from-background to-muted/30 border-t border-border/50 mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-12 md:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 md:gap-10">
              <div className="space-y-4">
                <Link href="/" className="inline-flex items-center gap-2.5 hover:opacity-90 transition-opacity">
                  <div className="relative h-9 w-9 overflow-hidden rounded-lg border border-primary/20 bg-primary/5 flex-shrink-0">
                    <Image src="/apple-icon.png" alt="Organic Bazaar logo" fill className="object-cover" sizes="36px" />
                  </div>
                  <span className="text-lg font-bold tracking-tight text-foreground">Organic Bazaar</span>
                </Link>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                  Pure Bilona Desi Ghee, raw honey, and wholesome Pakistani village essentials crafted in small batches without preservatives.
                </p>
                <a
                  href={headerWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#15803d] hover:underline"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp: {SITE_CONFIG.whatsappDisplay}
                </a>
                <div className="flex gap-3 pt-1">
                  <Link
                    href="https://facebook.com/organicbazaar"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-lg bg-muted hover:bg-primary/10 flex items-center justify-center text-foreground/60 hover:text-primary transition-all"
                    aria-label="Facebook"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                  </Link>
                  <Link
                    href="https://instagram.com/organicbazaarofficial"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-lg bg-muted hover:bg-primary/10 flex items-center justify-center text-foreground/60 hover:text-primary transition-all"
                    aria-label="Instagram"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.057-1.645.069-4.849.069-3.204 0-3.584-.012-4.849-.069-4.358-.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.205.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.204-.013-3.663-.069-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073z" />
                      <circle cx="12" cy="12" r="3.5" fill="currentColor" />
                      <circle cx="18.5" cy="5.5" r="1.5" fill="currentColor" />
                    </svg>
                  </Link>
                </div>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wide">Shop</p>
                <ul className="space-y-2.5 text-sm">
                  <li>
                    <Link href="/products" className="text-muted-foreground hover:text-primary transition-colors">
                      All Products
                    </Link>
                  </li>
                  <li>
                    <Link href="/#collections" className="text-muted-foreground hover:text-primary transition-colors">
                      Collections
                    </Link>
                  </li>
                  <li>
                    <Link href="/blog" className="text-muted-foreground hover:text-primary transition-colors">
                      Organic Journal
                    </Link>
                  </li>
                  <li>
                    <Link href="/about" className="text-muted-foreground hover:text-primary transition-colors">
                      Our Story
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wide">Support</p>
                <ul className="space-y-2.5 text-sm">
                  <li>
                    <Link href="/faq" className="text-muted-foreground hover:text-primary transition-colors">
                      FAQ
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/shipping-returns"
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      Shipping &amp; Returns
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="text-muted-foreground hover:text-primary transition-colors">
                      Contact Us
                    </Link>
                  </li>
                  <li>
                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      Email Support
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wide">Company</p>
                <ul className="space-y-2.5 text-sm">
                  <li>
                    <Link href="/privacy-policy" className="text-muted-foreground hover:text-primary transition-colors">
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link href="/terms" className="text-muted-foreground hover:text-primary transition-colors">
                      Terms of Service
                    </Link>
                  </li>
                  <li>
                    <Link href="/cookies" className="text-muted-foreground hover:text-primary transition-colors">
                      Cookie Policy
                    </Link>
                  </li>
                  <li>
                    <Link href="/sustainability" className="text-muted-foreground hover:text-primary transition-colors">
                      Purity &amp; Sourcing
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wide">Newsletter</p>
                <p className="text-sm text-muted-foreground mb-3">
                  Get fresh batch alerts, Bilona recipes, and seasonal pantry offers.
                </p>
                <NewsletterSignup source="footer" variant="compact" />
              </div>
            </div>

            <div className="border-t border-border/50" />

            <div className="py-6 md:py-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
              <p>&copy; 2026 Organic Bazaar. All rights reserved. Pure &amp; ethically sourced in Pakistan.</p>
              <div className="flex gap-6">
                <Link href="/privacy-policy" className="hover:text-primary transition-colors">
                  Privacy
                </Link>
                <Link href="/terms" className="hover:text-primary transition-colors">
                  Terms
                </Link>
                <Link href="/sitemap.xml" className="hover:text-primary transition-colors">
                  Sitemap
                </Link>
              </div>
            </div>
          </div>
        </footer>

        <WhatsAppWidget />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}

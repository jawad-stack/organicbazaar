"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import useEmblaCarousel from "embla-carousel-react"
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatCurrency } from "@/lib/format"
import { SITE_CONFIG } from "@/lib/site-config"
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp"

export interface HeroSlide {
  id: string
  badge: string
  title: string
  highlight: string
  subtitle: string
  image: string
  imageAlt: string
  ctaHref: string
  ctaLabel: string
  featuredProduct: {
    name: string
    pack: string
    price: number
    slug: string
    sku?: string
    note: string
  }
}

interface HeroCarouselProps {
  slides: HeroSlide[]
}

const AUTOPLAY_INTERVAL_MS = 5500

export function HeroCarousel({ slides }: HeroCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, duration: 28 })
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    const hydrateRest = () => setHydrated(true)
    window.addEventListener("pointerdown", hydrateRest, { once: true, passive: true })
    const timer = window.setTimeout(hydrateRest, 1800)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("pointerdown", hydrateRest)
    }
  }, [])

  const onSelect = useCallback(() => {
    if (!emblaApi) return
    setSelectedIndex(emblaApi.selectedScrollSnap())
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    onSelect()
    emblaApi.on("select", onSelect)
    emblaApi.on("reInit", onSelect)
    return () => {
      emblaApi.off("select", onSelect)
      emblaApi.off("reInit", onSelect)
    }
  }, [emblaApi, onSelect])

  useEffect(() => {
    if (!emblaApi || isPaused || isHovered || slides.length <= 1) {
      if (timerRef.current) clearInterval(timerRef.current)
      return
    }

    timerRef.current = setInterval(() => {
      emblaApi.scrollNext()
    }, AUTOPLAY_INTERVAL_MS)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [emblaApi, isPaused, isHovered, slides.length])

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi])
  const scrollTo = useCallback((idx: number) => emblaApi?.scrollTo(idx), [emblaApi])

  if (!slides || slides.length === 0) return null

  const activeSlide = slides[selectedIndex] || slides[0]

  return (
    <section
      aria-label="Featured Organic Bazaar Showcase"
      className="relative bg-background"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Main Full-Bleed Responsive Carousel */}
      <div className="relative overflow-hidden">
        <div ref={emblaRef} className="overflow-hidden">
          <div className="flex">
            {slides.map((slide, idx) => {
              const whatsappUrl = buildWhatsAppOrderUrl([
                {
                  productName: slide.featuredProduct.name,
                  variantName: slide.featuredProduct.pack,
                  price: slide.featuredProduct.price,
                  quantity: 1,
                  sku: slide.featuredProduct.sku,
                  slug: slide.featuredProduct.slug,
                },
              ])

              const isFirstSlide = idx === 0
              const HeadingTag = isFirstSlide ? "h1" : "h2"

              return (
                <div
                  key={slide.id}
                  className="relative flex-[0_0_100%] min-w-0 min-h-[460px] sm:min-h-[500px] md:min-h-[540px] lg:min-h-[580px] flex items-end md:items-center"
                >
                  {/* Background Visual */}
                  {(isFirstSlide || hydrated) && (
                    <Image
                      src={slide.image}
                      alt={slide.imageAlt}
                      fill
                      priority={isFirstSlide}
                      fetchPriority={isFirstSlide ? "high" : "low"}
                      loading={isFirstSlide ? "eager" : "lazy"}
                      decoding={isFirstSlide ? "sync" : "async"}
                      quality={72}
                      sizes="100vw"
                      className={`object-cover object-center transition-transform duration-[2500ms] ease-out ${
                        selectedIndex === idx ? "scale-100" : "scale-105"
                      }`}
                    />
                  )}

                  {/* Adaptive Multi-Screen Scrims for Contrast */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20 md:bg-gradient-to-r md:from-black/80 md:via-black/50 md:to-black/20" />

                  {/* Slide Content Container */}
                  <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 md:py-16">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end lg:items-center">
                      {/* Left Editorial Column (Mobile + Tablet + Desktop) */}
                      <div className="lg:col-span-7 space-y-4 sm:space-y-5 text-white">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-semibold tracking-wide">
                          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                          <span>{slide.badge}</span>
                        </div>

                        <HeadingTag className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-balance">
                          {slide.title}{" "}
                          <span className="text-amber-300 block sm:inline">{slide.highlight}</span>
                        </HeadingTag>

                        <p className="text-sm sm:text-base md:text-lg text-white/85 max-w-xl leading-relaxed line-clamp-3 md:line-clamp-none">
                          {slide.subtitle}
                        </p>

                        {/* Mobile/Tablet Quick Price Pill */}
                        <div className="flex lg:hidden flex-wrap items-center gap-2.5 pt-1 text-xs">
                          <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 font-semibold">
                            {slide.featuredProduct.name} ({slide.featuredProduct.pack}) &bull;{" "}
                            {formatCurrency(slide.featuredProduct.price)}
                          </span>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3 pt-1">
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white px-6 py-3 text-sm sm:text-base font-semibold shadow-lg hover:scale-[1.01] transition-all"
                          >
                            <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                            Order on WhatsApp &bull; {formatCurrency(slide.featuredProduct.price)}
                          </a>
                          <Button
                            asChild
                            size="lg"
                            variant="outline"
                            className="bg-white/10 hover:bg-white/20 text-white border-white/30 backdrop-blur-md"
                          >
                            <Link href={slide.ctaHref} className="group">
                              {slide.ctaLabel}
                              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                            </Link>
                          </Button>
                        </div>
                      </div>

                      {/* Right Desktop Floating Product Card (lg+) */}
                      <div className="hidden lg:flex lg:col-span-5 justify-end">
                        <div className="w-full max-w-sm rounded-2xl bg-background/92 backdrop-blur-xl border border-white/25 p-6 shadow-2xl text-foreground space-y-4">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-primary/10 text-primary">
                              Featured Pick
                            </span>
                            <span className="text-xs font-medium text-muted-foreground">
                              {slide.featuredProduct.pack}
                            </span>
                          </div>

                          <div>
                            <h3 className="text-xl font-bold text-foreground leading-snug">
                              {slide.featuredProduct.name}
                            </h3>
                            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                              {slide.featuredProduct.note}
                            </p>
                          </div>

                          <div className="flex items-baseline justify-between border-y border-border/60 py-3">
                            <div>
                              <span className="text-xs text-muted-foreground block">Starting Price</span>
                              <span className="text-2xl font-bold text-primary">
                                {formatCurrency(slide.featuredProduct.price)}
                              </span>
                            </div>
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              100% Pure
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            <a
                              href={whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white px-3 py-2.5 text-xs font-semibold transition-colors"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              Order Now
                            </a>
                            <Button asChild size="sm" variant="outline" className="h-auto py-2.5 text-xs">
                              <Link href={`/products/${encodeURIComponent(slide.featuredProduct.slug)}`}>
                                View Details
                              </Link>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Desktop Previous / Next Floating Controls */}
        <button
          type="button"
          onClick={scrollPrev}
          aria-label="Previous slide"
          className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 text-white backdrop-blur-md border border-white/20 items-center justify-center transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={scrollNext}
          aria-label="Next slide"
          className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 text-white backdrop-blur-md border border-white/20 items-center justify-center transition-all"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Multi-Screen Interactive Thumbnail & Progress Bar Dock */}
      <div className="border-b border-border/60 bg-card/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Desktop & Tablet Rich Story Switcher */}
            <div className="hidden sm:grid sm:grid-cols-4 gap-2.5 flex-1">
              {slides.map((slide, idx) => {
                const isActive = selectedIndex === idx
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => scrollTo(idx)}
                    className={`group relative flex items-center gap-3 rounded-xl p-2 text-left border transition-all overflow-hidden ${
                      isActive
                        ? "border-primary bg-primary/5 shadow-xs"
                        : "border-border/50 hover:border-primary/40 hover:bg-muted/40"
                    }`}
                  >
                    <div className="relative w-12 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                      <Image
                        src={slide.image}
                        alt={slide.featuredProduct.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-semibold truncate ${isActive ? "text-primary" : "text-foreground"}`}>
                        {slide.featuredProduct.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {slide.featuredProduct.pack} &bull; {formatCurrency(slide.featuredProduct.price)}
                      </p>
                    </div>
                    {isActive && (
                      <span
                        className="absolute bottom-0 left-0 h-0.5 bg-primary transition-all duration-300"
                        style={{ width: "100%" }}
                      />
                    )}
                  </button>
                )
              })}
            </div>

            {/* Mobile Compact Controls & Dots (min 28px touch targets) */}
            <div className="flex sm:hidden items-center justify-between w-full gap-2">
              <div className="flex items-center gap-0.5">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => scrollTo(idx)}
                    aria-label={`Go to slide ${idx + 1}: ${slide.featuredProduct.name}`}
                    className="min-w-7 min-h-7 flex items-center justify-center p-1.5"
                  >
                    <span
                      className={`h-2 rounded-full transition-all block ${
                        selectedIndex === idx ? "w-6 bg-primary" : "w-2 bg-muted-foreground/45"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={scrollPrev}
                  aria-label="Previous slide"
                  className="min-w-8 min-h-8 flex items-center justify-center p-1.5 rounded-lg border border-border/60 text-foreground hover:bg-muted"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={scrollNext}
                  aria-label="Next slide"
                  className="min-w-8 min-h-8 flex items-center justify-center p-1.5 rounded-lg border border-border/60 text-foreground hover:bg-muted"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Play / Pause & Active Meta */}
            <div className="hidden md:flex items-center gap-3 pl-2 border-l border-border/60">
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? "Resume slideshow" : "Pause slideshow"}
                className="p-2 rounded-lg border border-border/60 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
              <div className="text-right">
                <p className="text-[11px] font-semibold text-foreground">
                  {selectedIndex + 1} / {slides.length}
                </p>
                <p className="text-[10px] text-muted-foreground inline-flex items-center gap-1">
                  <Truck className="w-3 h-3 text-primary" /> Free &gt; Rs.{SITE_CONFIG.freeShippingThreshold}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Screen-reader live caption for active slide */}
      <p className="sr-only" aria-live="polite">
        Showing {activeSlide.featuredProduct.name} ({activeSlide.featuredProduct.pack})
      </p>
    </section>
  )
}

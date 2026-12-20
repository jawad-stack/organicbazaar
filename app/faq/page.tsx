import type { Metadata } from "next"
import Link from "next/link"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { generateBreadcrumbSchema, generateFAQSchema } from "@/lib/seo/structured-data"
import { getWhatsAppUrl, SITE_CONFIG } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "Frequently Asked Questions | Organic Bazaar Pakistan",
  description:
    "Answers about Organic Bazaar's Bilona Desi Ghee, purity testing, direct WhatsApp ordering (+92 337 5867343), and nationwide delivery across Pakistan.",
  keywords: ["organic bazaar faq", "bilona desi ghee faq", "whatsapp order desi ghee pakistan"],
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    title: "Frequently Asked Questions | Organic Bazaar Pakistan",
    description: "Answers on Bilona Desi Ghee purity, storage, shipping rates, and WhatsApp ordering in Pakistan.",
    type: "website",
    url: `${SITE_CONFIG.url}/faq`,
  },
}

const faqs = [
  {
    q: "How do I place an order on Organic Bazaar?",
    a: `All orders are placed directly through WhatsApp at ${SITE_CONFIG.whatsappDisplay}. Simply choose your product pack and quantity and tap "Order on WhatsApp" — your complete order summary (product, pack size, SKU, quantity, delivery, and total) will open automatically in WhatsApp so you can send it in one tap.`,
  },
  {
    q: "How do I know your Desi Ghee is 100% pure and Bilona-made?",
    a: "Our Desi Ghee is churned from cultured whole-milk dahi in small batches rather than commercial cream or blended oils. Pure Bilona ghee naturally forms soft crystalline grains (danedar texture) at room temperature and carries a mild, nutty traditional aroma.",
  },
  {
    q: "What is the difference between Cow Desi Ghee and Buffalo Desi Ghee?",
    a: "Cow Desi Ghee has a golden hue, lighter texture, and mild aroma preferred for daily rotis, babies, and wellness routines. Buffalo Desi Ghee is pale ivory-white, richer in fat, and widely favored for parathas, halwa, and traditional mithai.",
  },
  {
    q: "How do shipping rates and delivery times work across Pakistan?",
    a: "Standard Nationwide Delivery is Rs.150 (3-5 business days) and is completely FREE on all orders over Rs.1,500. Express Courier (1-2 business days to major cities) is Rs.250, and Priority Next-Day delivery (Lahore, Islamabad, Karachi) is Rs.500.",
  },
  {
    q: "How is Desi Ghee packed so jars do not leak during courier transit?",
    a: "Every jar is induction-sealed / tamper-evident capped, individually cushioned, and boxed cleanly before dispatch so it arrives intact anywhere in Pakistan.",
  },
  {
    q: "How should I store Desi Ghee and Raw Honey at home?",
    a: "Store tightly sealed in a cool, dry cupboard away from direct sunlight and heat. Always use a completely dry spoon — never refrigerate raw honey, as cool winter storage may naturally crystallize pure unheated honey (gently warm in a bowl of warm water to liquefy).",
  },
  {
    q: "What happens if my jar arrives damaged or the seal is broken?",
    a: `Take a photo within 48 hours of delivery and send it on WhatsApp at ${SITE_CONFIG.whatsappDisplay} (or email ${SITE_CONFIG.email}). We replace damaged or compromised parcels quickly at zero extra cost to you.`,
  },
]

export default function FAQPage() {
  const whatsappUrl = getWhatsAppUrl(`Assalam-o-Alaikum ${SITE_CONFIG.name}! I have a question.`)
  const faqSchema = generateFAQSchema(faqs)
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "FAQ", path: "/faq" },
  ])

  return (
    <main className="bg-background">
      <section className="py-16 md:py-24 bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">Frequently Asked Questions</h1>
          <p className="text-lg text-muted-foreground">
            Everything you need to know about our Bilona Desi Ghee, storage, WhatsApp ordering, and delivery across Pakistan
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((item, idx) => (
              <AccordionItem key={idx} value={`faq-${idx}`}>
                <AccordionTrigger className="text-left text-base font-semibold">{item.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <div className="mt-16 p-8 bg-muted/30 rounded-xl border border-border/50 text-center space-y-4">
            <h2 className="text-2xl font-bold text-foreground">Still have questions?</h2>
            <p className="text-muted-foreground">
              Message us directly on WhatsApp at{" "}
              <strong className="text-foreground">{SITE_CONFIG.whatsappDisplay}</strong> for quick assistance.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-md bg-[#16a34a] hover:bg-[#15803d] text-white px-6 py-2.5 text-sm font-semibold transition-colors"
              >
                Chat on WhatsApp
              </a>
              <Button asChild variant="outline">
                <Link href="/contact">Contact Form</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
    </main>
  )
}

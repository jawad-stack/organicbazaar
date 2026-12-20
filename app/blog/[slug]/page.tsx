import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { notFound, unstable_rethrow } from "next/navigation"
import { formatDistanceToNow } from "date-fns"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ShareButton } from "@/components/share-button"
import { connectDB } from "@/lib/db/connection"
import { BlogPost } from "@/lib/db/models/blog"
import { escapeRegex } from "@/lib/format"
import { renderArticleContentToHtml } from "@/lib/markdown"
import { generateBlogPostSchema, generateBreadcrumbSchema } from "@/lib/seo/structured-data"
import { SITE_CONFIG } from "@/lib/site-config"

export const revalidate = 120

interface PageProps {
  params: Promise<{ slug: string }>
}

async function findPublishedPost(rawSlug: string) {
  const decodedSlug = decodeURIComponent(rawSlug)
  const slugCandidates = Array.from(new Set([rawSlug, decodedSlug]))

  let post = (await BlogPost.findOne({
    slug: { $in: slugCandidates },
    status: "published",
  }).lean()) as any

  if (!post) {
    post = (await BlogPost.findOne({
      slug: new RegExp(`^${escapeRegex(decodedSlug)}$`, "i"),
      status: "published",
    }).lean()) as any
  }

  return post
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params

  try {
    await connectDB()
    const post = await findPublishedPost(slug)

    if (!post) {
      return {
        title: "Post Not Found | Organic Bazaar",
      }
    }

    const canonicalPath = `/blog/${encodeURIComponent(post.slug)}`
    return {
      title: `${post.title} | Organic Bazaar Blog`,
      description: (post.seoDescription || post.excerpt || "").slice(0, 160),
      keywords: post.seoKeywords,
      alternates: {
        canonical: canonicalPath,
      },
      openGraph: {
        title: post.title,
        description: post.excerpt,
        type: "article",
        url: `${SITE_CONFIG.url}${canonicalPath}`,
        publishedTime: post.publishedAt?.toISOString(),
        authors: [post.author],
        images: post.image
          ? [
              {
                url: post.image,
                width: 1200,
                height: 630,
              },
            ]
          : [],
      },
    }
  } catch (error) {
    console.error("Error generating blog metadata:", error)
    return {
      title: "Journal | Organic Bazaar",
    }
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params

  try {
    await connectDB()

    const post = await findPublishedPost(slug)

    if (!post) {
      notFound()
    }

    await BlogPost.updateOne({ _id: post._id }, { $inc: { views: 1 } })

    const relatedPosts = await BlogPost.find({
      category: post.category,
      _id: { $ne: post._id },
      status: "published",
    })
      .limit(3)
      .lean()

    const serializedPost = {
      ...post,
      _id: String(post._id),
      publishedAt: post.publishedAt?.toISOString() || new Date().toISOString(),
      createdAt: post.createdAt?.toISOString(),
      updatedAt: post.updatedAt?.toISOString(),
    }

    const serializedRelated = relatedPosts.map((p: any) => ({
      ...p,
      _id: String(p._id),
      publishedAt: p.publishedAt?.toISOString(),
    }))

    const formattedHtml = renderArticleContentToHtml(serializedPost.content || "")
    const wordCount = (serializedPost.content || "").trim().split(/\s+/).filter(Boolean).length
    const readingMinutes = Math.max(1, Math.round(wordCount / 200))
    const blogSchema = generateBlogPostSchema(serializedPost)
    const breadcrumbSchema = generateBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Journal", path: "/blog" },
      { name: serializedPost.title, path: `/blog/${encodeURIComponent(serializedPost.slug)}` },
    ])

    return (
      <main className="bg-background">
        <div className="sticky top-16 z-40 bg-background/95 backdrop-blur border-b border-border/50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <Link href="/blog" className="inline-flex items-center text-primary hover:text-primary/80 transition-colors">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Blog
            </Link>
          </div>
        </div>

        <section className="relative h-80 md:h-[460px] overflow-hidden bg-muted">
          <Image
            src={serializedPost.image || "/placeholder.svg?height=630&width=1200"}
            alt={serializedPost.title}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/15 to-transparent" />
        </section>

        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="mb-8 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4 flex-wrap">
                <Link
                  href={`/blog?category=${encodeURIComponent(serializedPost.category)}`}
                  className="inline-block px-3 py-1 bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-primary/20 transition-colors"
                >
                  {serializedPost.category}
                </Link>
                <span className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(serializedPost.publishedAt), { addSuffix: true })}
                </span>
              </div>
              <ShareButton title={serializedPost.title} text={serializedPost.excerpt} />
            </div>

            <h1 className="text-3xl md:text-5xl font-bold text-foreground text-balance leading-tight">
              {serializedPost.title}
            </h1>

            <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
              <span>By {serializedPost.author}</span>
              <span>&bull;</span>
              <span>{readingMinutes} min read</span>
              <span>&bull;</span>
              <span>{(serializedPost.views || 0) + 1} views</span>
            </div>
          </div>

          <div className="h-px bg-border/50 my-8" />

          {/* Key Takeaways Callout (GEO & Quick Reader Summary) */}
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-5 mb-8">
            <p className="text-xs font-bold uppercase tracking-wider text-primary mb-2">Key Summary</p>
            <p className="text-base md:text-lg text-foreground/90 leading-relaxed font-medium">
              {serializedPost.excerpt}
            </p>
          </div>

          <div
            className="max-w-none mb-12 text-base md:text-lg"
            dangerouslySetInnerHTML={{ __html: formattedHtml }}
          />

          <div className="h-px bg-border/50 my-12" />

          <div className="bg-muted/30 rounded-lg p-6 mb-12 border border-border/50">
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Written by</p>
            <p className="text-lg font-semibold text-foreground">{serializedPost.author}</p>
            <p className="text-sm text-muted-foreground mt-1">
              Sharing traditional Pakistani organic food wisdom, Bilona craft, and natural pantry guidance.
            </p>
          </div>

          {serializedRelated && serializedRelated.length > 0 && (
            <section className="mt-16">
              <h2 className="text-3xl font-bold text-foreground mb-8">Related Articles</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {serializedRelated.map((relatedPost: any) => (
                  <Link key={relatedPost._id} href={`/blog/${encodeURIComponent(relatedPost.slug)}`}>
                    <div className="group flex flex-col h-full rounded-lg border border-border/50 overflow-hidden hover:border-primary/30 hover:shadow-md transition-all duration-300">
                      <div className="relative h-36 bg-muted overflow-hidden">
                        <Image
                          src={relatedPost.image || "/placeholder.svg?height=300&width=400"}
                          alt={relatedPost.title}
                          fill
                          className="object-cover group-hover:scale-110 transition-transform duration-500"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                      </div>
                      <div className="p-4 flex flex-col flex-grow">
                        <h3 className="font-semibold text-foreground text-sm line-clamp-2 group-hover:text-primary transition-colors">
                          {relatedPost.title}
                        </h3>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>

        <section className="py-12 border-t border-border/50 bg-muted/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-foreground mb-4">Explore Pure Desi Pantry Essentials</h2>
            <p className="text-muted-foreground mb-6">
              Taste fresh Bilona Desi Ghee, raw organic honey, and cold-pressed pantry staples delivered across Pakistan.
            </p>
            <Button asChild size="lg" className="bg-gradient-to-r from-primary to-primary/90">
              <Link href="/products">Shop Pure Products</Link>
            </Button>
          </div>
        </section>

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      </main>
    )
  } catch (error) {
    unstable_rethrow(error)
    console.error("Error loading blog post:", error)
    notFound()
  }
}

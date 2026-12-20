import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { formatDistanceToNow } from "date-fns"
import { ArrowRight, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { connectDB } from "@/lib/db/connection"
import { BlogPost } from "@/lib/db/models/blog"
import { escapeRegex } from "@/lib/format"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Organic Living & Bilona Ghee Guide | Organic Bazaar Blog",
  description:
    "Explore traditional Pakistani food wisdom, Bilona Desi Ghee recipes, purity testing tips, and organic wellness guides at Organic Bazaar.",
  keywords: ["desi ghee blog", "bilona ghee benefits", "pure honey pakistan", "organic living pakistan"],
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "Organic Living & Bilona Ghee Guide | Organic Bazaar Blog",
    description: "Stories, nutrition insights, and kitchen guides from Organic Bazaar.",
    type: "website",
    url: "https://organicbazaar.online/blog",
  },
}

interface BlogPageProps {
  searchParams: Promise<{ category?: string; q?: string }>
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const { category = "", q = "" } = await searchParams
  const activeCategory = category.trim()
  const activeQuery = q.trim()

  try {
    await connectDB()

    const query: Record<string, any> = { status: "published" }
    if (activeCategory) {
      query.category = new RegExp(`^${escapeRegex(activeCategory)}$`, "i")
    }
    if (activeQuery) {
      const rx = new RegExp(escapeRegex(activeQuery), "i")
      query.$or = [{ title: rx }, { excerpt: rx }, { category: rx }, { author: rx }]
    }

    const [posts, categories] = await Promise.all([
      BlogPost.find(query).sort({ publishedAt: -1 }).limit(24).lean(),
      BlogPost.distinct("category", { status: "published" }),
    ])

    const serializedPosts = posts.map((p: any) => ({
      ...p,
      _id: String(p._id),
      publishedAt: (p.publishedAt || p.createdAt || new Date()).toISOString(),
      createdAt: p.createdAt?.toISOString(),
      updatedAt: p.updatedAt?.toISOString(),
    }))

    return (
      <main className="bg-background">
        <section className="py-12 md:py-16 bg-gradient-to-br from-primary/5 via-background to-accent/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground text-balance">
                Organic Living & Desi Pantry Journal
              </h1>
              <p className="text-base text-muted-foreground max-w-2xl mx-auto">
                Practical nutrition guides, traditional Bilona craftsmanship, and home remedies for a cleaner kitchen
              </p>

              <form
                action="/blog"
                method="GET"
                className="flex items-center gap-2 bg-card border border-border/50 rounded-lg p-1.5 max-w-md mx-auto mt-6"
              >
                {activeCategory && <input type="hidden" name="category" value={activeCategory} />}
                <Search className="w-4 h-4 text-muted-foreground flex-shrink-0 ml-2" />
                <input
                  type="search"
                  name="q"
                  defaultValue={activeQuery}
                  placeholder="Search articles (e.g. Bilona, Ghee, Honey)..."
                  className="flex-1 bg-transparent px-2 py-1.5 text-sm text-foreground placeholder:text-muted-foreground outline-none"
                />
                <Button type="submit" size="sm" variant="secondary">
                  Search
                </Button>
              </form>
            </div>
          </div>
        </section>

        <section className="py-6 border-b border-border/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap gap-2 items-center justify-center">
              <Button
                asChild
                variant={!activeCategory ? "default" : "outline"}
                size="sm"
                className="text-sm"
              >
                <Link href={activeQuery ? `/blog?q=${encodeURIComponent(activeQuery)}` : "/blog"}>All Posts</Link>
              </Button>
              {categories?.map((cat: string) => {
                const isSelected = activeCategory.toLowerCase() === cat.toLowerCase()
                const params = new URLSearchParams()
                params.set("category", cat)
                if (activeQuery) params.set("q", activeQuery)
                return (
                  <Button
                    key={cat}
                    asChild
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    className="text-sm"
                  >
                    <Link href={`/blog?${params.toString()}`}>{cat}</Link>
                  </Button>
                )
              })}
            </div>
          </div>
        </section>

        <section className="py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {(activeCategory || activeQuery) && (
              <div className="flex items-center justify-between flex-wrap gap-2 mb-6 text-sm text-muted-foreground">
                <span>
                  Showing {serializedPosts.length} article{serializedPosts.length === 1 ? "" : "s"}
                  {activeCategory ? ` in "${activeCategory}"` : ""}
                  {activeQuery ? ` matching "${activeQuery}"` : ""}
                </span>
                <Link href="/blog" className="text-primary hover:underline font-medium">
                  Clear filters
                </Link>
              </div>
            )}

            {serializedPosts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {serializedPosts.map((post: any) => (
                  <Link key={post._id} href={`/blog/${encodeURIComponent(post.slug)}`}>
                    <article className="group flex flex-col h-full rounded-lg border border-border/50 overflow-hidden hover:border-primary/30 hover:shadow-md transition-all duration-300 bg-card">
                      <div className="relative h-44 bg-muted overflow-hidden">
                        <Image
                          src={post.image || "/placeholder.svg?height=400&width=600&query=organic+lifestyle"}
                          alt={post.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                      </div>

                      <div className="flex flex-col flex-grow p-5">
                        <div className="flex items-center justify-between mb-2 gap-2">
                          <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                            {post.category}
                          </span>
                          <span className="text-xs text-muted-foreground flex-shrink-0">
                            {formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true })}
                          </span>
                        </div>

                        <h2 className="text-lg font-bold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {post.title}
                        </h2>

                        <p className="text-sm text-muted-foreground mb-4 flex-grow line-clamp-2">{post.excerpt}</p>

                        <div className="flex items-center text-primary font-semibold text-xs group-hover:translate-x-1 transition-transform">
                          Read More <ArrowRight className="w-3 h-3 ml-1.5" />
                        </div>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">No blog posts matched your filter.</p>
                <Button asChild variant="outline">
                  <Link href="/blog">View All Articles</Link>
                </Button>
              </div>
            )}
          </div>
        </section>
      </main>
    )
  } catch (error) {
    console.error("Error loading blog page:", error)
    return (
      <main className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Unable to Load Blog</h1>
          <p className="text-muted-foreground mb-6">
            We're having trouble loading the blog at the moment. Please try again later.
          </p>
          <Button asChild>
            <Link href="/">Return Home</Link>
          </Button>
        </div>
      </main>
    )
  }
}

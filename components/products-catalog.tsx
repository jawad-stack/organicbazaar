"use client"

import { useEffect, useMemo, useState } from "react"
import { Search } from "lucide-react"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"

interface CatalogCollection {
  _id: string
  name: string
  slug: string
}

interface CatalogProduct {
  _id: string
  name: string
  slug: string
  description: string
  images: Array<string | { url?: string }>
  variants: Array<{
    _id: string
    name?: string
    price: number
    compareAtPrice?: number
    stock?: number
    sku?: string
  }>
  collectionIds: string[]
  averageRating: number
  reviewCount: number
}

interface ProductsCatalogProps {
  products: CatalogProduct[]
  collections: CatalogCollection[]
  initialSearch?: string
  initialCollection?: string
}

type SortOption = "featured" | "price-asc" | "price-desc" | "rating"

export function ProductsCatalog({
  products,
  collections,
  initialSearch = "",
  initialCollection = "all",
}: ProductsCatalogProps) {
  const [search, setSearch] = useState(initialSearch)
  const [selectedCollection, setSelectedCollection] = useState<string>(initialCollection)
  const [sortBy, setSortBy] = useState<SortOption>("featured")

  useEffect(() => {
    if (typeof window === "undefined") return
    const params = new URLSearchParams(window.location.search)
    const urlQuery = params.get("q")
    const urlCollection = params.get("collection")
    if (urlQuery) setSearch(urlQuery)
    if (urlCollection) {
      const matched = collections.find((c) => c.slug === urlCollection || c._id === urlCollection)
      if (matched) setSelectedCollection(matched._id)
    }
  }, [collections])

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase()

    const filtered = products.filter((p) => {
      const matchesCollection =
        selectedCollection === "all" || p.collectionIds.includes(selectedCollection)

      const matchesQuery =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)

      return matchesCollection && matchesQuery
    })

    const getMinPrice = (p: CatalogProduct) => {
      const prices = p.variants.map((v) => v.price).filter((n) => typeof n === "number")
      return prices.length > 0 ? Math.min(...prices) : 0
    }

    return [...filtered].sort((a, b) => {
      if (sortBy === "price-asc") return getMinPrice(a) - getMinPrice(b)
      if (sortBy === "price-desc") return getMinPrice(b) - getMinPrice(a)
      if (sortBy === "rating") return b.averageRating - a.averageRating || b.reviewCount - a.reviewCount
      return 0
    })
  }, [products, search, selectedCollection, sortBy])

  return (
    <div className="space-y-8">
      {/* Search, Filter & Sort Toolbar */}
      <div className="rounded-xl border border-border/60 bg-card p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Desi Ghee, Honey, Desi Eggs, Atta..."
              className="w-full rounded-lg border border-border/60 bg-background pl-9 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="catalog-sort" className="text-xs font-medium text-muted-foreground whitespace-nowrap">
              Sort by:
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-lg border border-border/60 bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {collections.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              type="button"
              size="sm"
              variant={selectedCollection === "all" ? "default" : "outline"}
              onClick={() => setSelectedCollection("all")}
              className="h-8 text-xs"
            >
              All ({products.length})
            </Button>
            {collections.map((c) => {
              const count = products.filter((p) => p.collectionIds.includes(c._id)).length
              if (count === 0) return null
              return (
                <Button
                  key={c._id}
                  type="button"
                  size="sm"
                  variant={selectedCollection === c._id ? "default" : "outline"}
                  onClick={() => setSelectedCollection(c._id)}
                  className="h-8 text-xs"
                >
                  {c.name} ({count})
                </Button>
              )
            })}
          </div>
        )}
      </div>

      {/* Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product._id}
              id={product._id}
              name={product.name}
              slug={product.slug}
              images={product.images}
              variants={product.variants}
              averageRating={product.averageRating}
              reviewCount={product.reviewCount}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 rounded-xl border border-border/50 bg-muted/20">
          <p className="text-muted-foreground mb-4">No products match your search or category filter.</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSearch("")
              setSelectedCollection("all")
            }}
          >
            Reset Filters
          </Button>
        </div>
      )}
    </div>
  )
}

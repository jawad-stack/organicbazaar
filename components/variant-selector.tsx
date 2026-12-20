"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"

export interface ProductVariant {
  _id: string
  name: string
  attributes: Record<string, string>
  price: number
  compareAtPrice?: number
  stock: number
  sku: string
  image?: string
}

interface VariantSelectorProps {
  variants: ProductVariant[]
  onVariantSelect?: (variant: ProductVariant) => void
}

export function VariantSelector({ variants, onVariantSelect }: VariantSelectorProps) {
  const defaultVariant = variants.find((v) => v.stock > 0) || variants[0]
  const [selectedVariantId, setSelectedVariantId] = useState<string>(defaultVariant?._id || "")

  const selectedVariant = variants.find((v) => v._id === selectedVariantId) || defaultVariant

  const attributeKeys = selectedVariant
    ? Object.keys(selectedVariant.attributes || {}).filter((key) => key !== "_id" && selectedVariant.attributes[key])
    : []

  const selectVariant = (variant?: ProductVariant) => {
    if (!variant) return
    setSelectedVariantId(variant._id)
    onVariantSelect?.(variant)
  }

  return (
    <div className="space-y-4">
      {attributeKeys.length > 0 ? (
        attributeKeys.map((key) => (
          <div key={key}>
            <h3 className="font-semibold text-xs uppercase tracking-wider mb-2.5 text-muted-foreground">{key}</h3>
            <div className="flex gap-2.5 flex-wrap">
              {Array.from(new Set(variants.map((v) => v.attributes?.[key]).filter(Boolean))).map((value) => {
                const variantWithValue = variants.find((v) => v.attributes?.[key] === value)
                const isSelected = selectedVariant?.attributes?.[key] === value

                return (
                  <Button
                    key={`${key}-${value}`}
                    type="button"
                    size="sm"
                    variant={isSelected ? "default" : "outline"}
                    onClick={() => selectVariant(variantWithValue)}
                    className="capitalize transition-all duration-200 hover:border-primary"
                  >
                    {value}
                  </Button>
                )
              })}
            </div>
          </div>
        ))
      ) : variants.length > 1 ? (
        <div>
          <h3 className="font-semibold text-xs uppercase tracking-wider mb-2.5 text-muted-foreground">Select Pack</h3>
          <div className="flex gap-2.5 flex-wrap">
            {variants.map((variant) => {
              const isSelected = selectedVariant?._id === variant._id
              return (
                <Button
                  key={variant._id}
                  type="button"
                  size="sm"
                  variant={isSelected ? "default" : "outline"}
                  onClick={() => selectVariant(variant)}
                  className="transition-all duration-200 hover:border-primary"
                >
                  {variant.name || "Standard"}
                </Button>
              )
            })}
          </div>
        </div>
      ) : null}

      {selectedVariant && (
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
          <span>Pack: <strong className="text-foreground">{selectedVariant.name || "Standard"}</strong></span>
          {selectedVariant.sku && <span>SKU: {selectedVariant.sku}</span>}
        </div>
      )}
    </div>
  )
}

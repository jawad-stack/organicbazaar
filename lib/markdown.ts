/**
 * Lightweight, safe formatter that turns markdown/plaintext blog content into clean semantic HTML.
 */
function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function formatInline(line: string): string {
  return escapeHtml(line)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
}

export function renderArticleContentToHtml(raw: string): string {
  if (!raw) return ""

  // If content already looks like HTML tags, lightly normalize newlines without double-wrapping
  if (/<(p|h1|h2|h3|ul|ol|li|div|section|article|blockquote)\b/i.test(raw)) {
    return raw
  }

  const lines = raw.replace(/\r\n/g, "\n").split("\n")
  const chunks: string[] = []
  let inList = false

  const closeList = () => {
    if (inList) {
      chunks.push("</ul>")
      inList = false
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) {
      closeList()
      continue
    }

    if (line.startsWith("### ")) {
      closeList()
      chunks.push(`<h3 class="text-xl font-bold text-foreground mt-6 mb-2">${formatInline(line.slice(4))}</h3>`)
    } else if (line.startsWith("## ")) {
      closeList()
      chunks.push(`<h2 class="text-2xl font-bold text-foreground mt-8 mb-3">${formatInline(line.slice(3))}</h2>`)
    } else if (line.startsWith("# ")) {
      closeList()
      chunks.push(`<h2 class="text-3xl font-bold text-foreground mt-8 mb-4">${formatInline(line.slice(2))}</h2>`)
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      if (!inList) {
        chunks.push('<ul class="list-disc pl-6 space-y-2 text-foreground/90 my-4">')
        inList = true
      }
      chunks.push(`<li>${formatInline(line.slice(2))}</li>`)
    } else {
      closeList()
      chunks.push(`<p class="text-foreground/90 leading-relaxed mb-4">${formatInline(line)}</p>`)
    }
  }

  closeList()
  return chunks.join("\n")
}

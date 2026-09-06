import sanitizeHtml from 'sanitize-html'

export function formatBggDescription(raw: string | null): string {
  if (!raw) return ''

  return sanitizeHtml(raw, {
    allowedTags: ['b', 'i', 'em', 'strong', 'br', 'p', 'a', 'ul', 'ol', 'li'],
    allowedAttributes: {
      a: ['href'],
    },
  })
}
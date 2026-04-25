'use client'

import type { ReactNode } from 'react'

/**
 * Renderer Markdown minimalista para los mensajes del chat.
 *
 * Evitamos depender de `react-markdown` para no hinchar el bundle y para
 * tener control total del estilo (tablas compactas, listas densas, code
 * inline alineado con el resto de la UI). Cubre lo que un LLM suele
 * devolver en una respuesta:
 *   - Tablas GFM (`| col | col |` + separador `| --- | --- |`).
 *   - Listas con viñetas (`- `, `* `, `+ `) y numeradas (`1. `).
 *   - Code fences (``` ... ```), código en línea (`` ` ``).
 *   - Negrita (**x**), cursiva (*x* o _x_), enlaces ([txt](url)).
 *   - Cabeceras `# … ######`.
 *
 * Si el texto no contiene ninguna de estas marcas, cae a párrafos simples.
 */

type Block =
  | { kind: 'p'; content: string }
  | { kind: 'heading'; level: number; content: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; items: string[] }
  | { kind: 'code'; lang: string; content: string }
  | { kind: 'table'; header: string[]; rows: string[][] }

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '')
  return trimmed.split('|').map((c) => c.trim())
}

function isTableSeparator(line: string): boolean {
  return line.includes('-') && /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?\s*$/.test(line)
}

function isBlockStartLine(line: string, next: string | undefined): boolean {
  if (/^\s*```/.test(line)) return true
  if (/^(#{1,6})\s+/.test(line)) return true
  if (/^\s*[-*+]\s+/.test(line)) return true
  if (/^\s*\d+\.\s+/.test(line)) return true
  if (line.includes('|') && next !== undefined && isTableSeparator(next)) return true
  return false
}

function parseBlocks(text: string): Block[] {
  const blocks: Block[] = []
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (line.trim() === '') {
      i++
      continue
    }

    // Code fence ```lang ... ```
    if (/^\s*```/.test(line)) {
      const lang = line.trim().replace(/^```/, '').trim()
      i++
      const buf: string[] = []
      while (i < lines.length && !/^\s*```/.test(lines[i])) {
        buf.push(lines[i])
        i++
      }
      if (i < lines.length) i++ // cierre ```
      blocks.push({ kind: 'code', lang, content: buf.join('\n') })
      continue
    }

    // Tabla GFM: línea con `|` + siguiente es separador `| --- | --- |`
    if (line.includes('|') && isTableSeparator(lines[i + 1] ?? '')) {
      const header = splitTableRow(line)
      i += 2
      const rows: string[][] = []
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        rows.push(splitTableRow(lines[i]))
        i++
      }
      blocks.push({ kind: 'table', header, rows })
      continue
    }

    // Cabecera
    const h = /^(#{1,6})\s+(.*)$/.exec(line)
    if (h) {
      blocks.push({ kind: 'heading', level: h[1].length, content: h[2] })
      i++
      continue
    }

    // Lista con viñetas
    if (/^\s*[-*+]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*+]\s+/, ''))
        i++
      }
      blocks.push({ kind: 'ul', items })
      continue
    }

    // Lista numerada
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''))
        i++
      }
      blocks.push({ kind: 'ol', items })
      continue
    }

    // Párrafo: consume líneas siguientes hasta una blanco o inicio de otro bloque
    const paragraph: string[] = [line]
    i++
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !isBlockStartLine(lines[i], lines[i + 1])
    ) {
      paragraph.push(lines[i])
      i++
    }
    blocks.push({ kind: 'p', content: paragraph.join(' ') })
  }

  return blocks
}

// Inline: `code`, **bold**, *italic* / _italic_, [text](url)
const INLINE_RE =
  /(`[^`\n]+`)|(\*\*[^*\n]+?\*\*)|(\*[^*\n]+?\*)|(_[^_\n]+?_)|(\[[^\]\n]+?\]\([^)\n]+?\))/g

function safeUrl(url: string): string | null {
  const u = url.trim()
  // Sólo dejamos pasar esquemas seguros. Bloquea `javascript:` y similares.
  if (/^(https?:\/\/|mailto:|#|\/)/i.test(u)) return u
  return null
}

function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let lastIndex = 0
  let key = 0
  INLINE_RE.lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = INLINE_RE.exec(text)) !== null) {
    if (match.index > lastIndex) {
      out.push(text.slice(lastIndex, match.index))
    }
    const tok = match[0]
    if (tok.startsWith('`')) {
      out.push(
        <code key={`mdc-${key++}`} className="md-code">
          {tok.slice(1, -1)}
        </code>,
      )
    } else if (tok.startsWith('**')) {
      out.push(<strong key={`mdb-${key++}`}>{tok.slice(2, -2)}</strong>)
    } else if (tok.startsWith('*') || tok.startsWith('_')) {
      out.push(<em key={`mdi-${key++}`}>{tok.slice(1, -1)}</em>)
    } else if (tok.startsWith('[')) {
      const lm = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(tok)
      if (lm) {
        const href = safeUrl(lm[2])
        if (href) {
          out.push(
            <a
              key={`mda-${key++}`}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="md-link"
            >
              {lm[1]}
            </a>,
          )
        } else {
          out.push(lm[1])
        }
      } else {
        out.push(tok)
      }
    }
    lastIndex = match.index + tok.length
  }

  if (lastIndex < text.length) {
    out.push(text.slice(lastIndex))
  }

  return out
}

function Heading({ level, children }: { level: number; children: ReactNode }) {
  const cls = `md-h md-h${level}`
  switch (level) {
    case 1:
      return <h1 className={cls}>{children}</h1>
    case 2:
      return <h2 className={cls}>{children}</h2>
    case 3:
      return <h3 className={cls}>{children}</h3>
    case 4:
      return <h4 className={cls}>{children}</h4>
    case 5:
      return <h5 className={cls}>{children}</h5>
    default:
      return <h6 className={cls}>{children}</h6>
  }
}

export function MarkdownMessage({ text }: { text: string }) {
  const blocks = parseBlocks(text)
  return (
    <div className="md-body">
      {blocks.map((block, bi) => {
        switch (block.kind) {
          case 'heading':
            return (
              <Heading key={bi} level={block.level}>
                {renderInline(block.content)}
              </Heading>
            )
          case 'ul':
            return (
              <ul key={bi} className="md-list md-ul">
                {block.items.map((it, ii) => (
                  <li key={ii}>{renderInline(it)}</li>
                ))}
              </ul>
            )
          case 'ol':
            return (
              <ol key={bi} className="md-list md-ol">
                {block.items.map((it, ii) => (
                  <li key={ii}>{renderInline(it)}</li>
                ))}
              </ol>
            )
          case 'code':
            return (
              <pre key={bi} className="md-pre" data-lang={block.lang || undefined}>
                <code>{block.content}</code>
              </pre>
            )
          case 'table':
            return (
              <div key={bi} className="md-table-wrap">
                <table className="md-table">
                  <thead>
                    <tr>
                      {block.header.map((h, hi) => (
                        <th key={hi}>{renderInline(h)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, ri) => (
                      <tr key={ri}>
                        {row.map((cell, ci) => (
                          <td key={ci}>{renderInline(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          case 'p':
          default:
            return (
              <p key={bi} className="md-p">
                {renderInline(block.content)}
              </p>
            )
        }
      })}
    </div>
  )
}

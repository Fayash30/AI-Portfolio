// Deliberately small, text-only Markdown subset for AI chat. Nothing in
// the parsed document can introduce an href, image, HTML element or script.
export type ByteInline = { kind: "text" | "strong" | "emphasis" | "code"; text: string };
export type ByteBlock =
  | { kind: "paragraph" | "heading" | "quote"; spans: ByteInline[] }
  | { kind: "list"; ordered: boolean; start: number; items: ByteInline[][] }
  | { kind: "code"; text: string };

function inline(text: string): ByteInline[] {
  const spans: ByteInline[] = [];
  // Markdown links/images become their label only; the actual clickable
  // destinations are added separately by the existing allowlisted link UI.
  const pattern = /!?\[([^\]\n]*)\]\((?:[^()\n]|\([^()\n]*\))*\)|`([^`\n]+)`|\*\*([^\n]+?)\*\*|__([^\n]+?)__|(?<!\*)\*([^*\n]+)\*(?!\*)|(?<![\w_])_([^_\n]+)_(?![\w_])/g;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    const at = match.index;
    if (at > cursor) spans.push({ kind: "text", text: text.slice(cursor, at) });
    if (match[1] !== undefined) spans.push({ kind: "text", text: match[1] });
    else if (match[2] !== undefined) spans.push({ kind: "code", text: match[2] });
    else if (match[3] !== undefined || match[4] !== undefined) spans.push({ kind: "strong", text: match[3] ?? match[4] });
    else spans.push({ kind: "emphasis", text: match[5] ?? match[6] });
    cursor = at + match[0].length;
  }
  if (cursor < text.length) spans.push({ kind: "text", text: text.slice(cursor) });
  return spans.filter(span => span.text.length > 0);
}

type TextBlock = { kind: "paragraph" | "heading" | "quote"; text: string };
type ListBlock = { kind: "list"; ordered: boolean; start: number; items: string[] };
type CodeBlock = { kind: "code"; text: string };

export function parseByteMarkup(source: string): ByteBlock[] {
  const raw: (TextBlock | ListBlock | CodeBlock)[] = [];
  let current: TextBlock | ListBlock | CodeBlock | null = null;
  let inCode = false;

  function flush() {
    if (current) raw.push(current);
    current = null;
  }

  for (const line of source.replace(/\r\n?/g, "\n").split("\n")) {
    if (/^\s*```/.test(line)) {
      if (inCode) flush();
      else { flush(); current = { kind: "code", text: "" }; }
      inCode = !inCode;
      continue;
    }
    if (inCode && current?.kind === "code") {
      current.text += (current.text ? "\n" : "") + line;
      continue;
    }
    if (!line.trim()) { flush(); continue; }

    const bullet = line.match(/^\s*(?:[-+*•]\s+|(\d{1,4})[.)]\s+)(.*)$/);
    if (bullet) {
      const ordered = bullet[1] !== undefined;
      if (current?.kind !== "list" || current.ordered !== ordered) {
        flush();
        current = { kind: "list", ordered, start: ordered ? Number(bullet[1]) : 1, items: [] };
      }
      current.items.push(bullet[2].trim());
      continue;
    }

    const heading = line.match(/^\s*#{1,6}\s+(.+?)(?:\s+#+)?\s*$/);
    if (heading) {
      flush();
      raw.push({ kind: "heading", text: heading[1] });
      continue;
    }

    const quote = line.match(/^\s*>\s?(.*)$/);
    if (quote) {
      if (current?.kind !== "quote") { flush(); current = { kind: "quote", text: "" }; }
      current.text += (current.text ? "\n" : "") + quote[1];
      continue;
    }

    // Indented wrap lines belong to the previous list entry.
    if (current?.kind === "list" && /^\s{2,}\S/.test(line) && current.items.length) {
      current.items[current.items.length - 1] += "\n" + line.trim();
      continue;
    }

    if (current?.kind !== "paragraph") { flush(); current = { kind: "paragraph", text: "" }; }
    current.text += (current.text ? "\n" : "") + line.trim();
  }
  flush();

  return raw.map(block => {
    if (block.kind === "list") return { ...block, items: block.items.map(inline) };
    if (block.kind === "code") return block;
    return { kind: block.kind, spans: inline(block.text) };
  });
}

function spanLength(spans: ByteInline[]) {
  return spans.reduce((total, span) => total + Array.from(span.text).length, 0);
}

// Reveal only parsed display characters, not Markdown delimiters. The same
// semantic blocks and formatting are used during typing and after completion.
export function revealByteMarkup(blocks: ByteBlock[], progress: number): ByteBlock[] {
  if (progress >= 1) return blocks;
  const length = blocks.reduce((total, block) => total + (
    block.kind === "code" ? Array.from(block.text).length :
      block.kind === "list" ? block.items.reduce((sum, item) => sum + spanLength(item), 0) :
        spanLength(block.spans)
  ), 0);
  let remaining = Math.ceil(length * Math.max(0, progress));
  if (!remaining) return [];

  function cut(text: string) {
    const chars = Array.from(text);
    const result = chars.slice(0, remaining).join("");
    remaining -= Math.min(remaining, chars.length);
    return result;
  }

  function visible(spans: ByteInline[]) {
    const result: ByteInline[] = [];
    for (const span of spans) {
      if (remaining <= 0) break;
      result.push({ ...span, text: cut(span.text) });
    }
    return result;
  }

  const result: ByteBlock[] = [];
  for (const block of blocks) {
    if (remaining <= 0) break;
    if (block.kind === "code") result.push({ kind: "code", text: cut(block.text) });
    else if (block.kind === "list") {
      const items: ByteInline[][] = [];
      for (const item of block.items) {
        if (remaining <= 0) break;
        items.push(visible(item));
      }
      result.push({ ...block, items });
    } else result.push({ kind: block.kind, spans: visible(block.spans) });
  }
  return result;
}

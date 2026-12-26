import { useMemo } from "react";
import type { ReactNode } from "react";
import { parseByteMarkup, revealByteMarkup } from "../data/byteMarkup";
import type { ByteInline } from "../data/byteMarkup";

function Spans({ spans }: { spans: ByteInline[] }) {
  return spans.map(({ kind, text }, index) => {
    if (kind === "strong") return <strong key={index}>{text}</strong>;
    if (kind === "emphasis") return <em key={index}>{text}</em>;
    if (kind === "code") return <code key={index}>{text}</code>;
    return <span key={index}>{text}</span>;
  });
}

export default function ByteReplyContent({ content, progress }: { content: string; progress?: number }) {
  const parsed = useMemo(() => parseByteMarkup(content), [content]);
  const blocks = progress === undefined ? parsed : revealByteMarkup(parsed, progress);
  const typing = progress !== undefined;
  const caret = typing ? <span className="byte-reveal-caret" aria-hidden="true" /> : null;
  return (
    <div className="byte-reply-content">
      {blocks.map((block, index): ReactNode => {
        const end = index === blocks.length - 1 ? caret : null;
        if (block.kind === "list") {
          const entries = block.items.map((item, itemIndex) => (
            <li key={itemIndex}><Spans spans={item} />{itemIndex === block.items.length - 1 ? end : null}</li>
          ));
          return block.ordered
            ? <ol key={index} start={block.start}>{entries}</ol>
            : <ul key={index}>{entries}</ul>;
        }
        if (block.kind === "code") return <pre key={index}><code>{block.text}</code>{end}</pre>;
        if (block.kind === "heading") return <h3 key={index}><Spans spans={block.spans} />{end}</h3>;
        if (block.kind === "quote") return <blockquote key={index}><Spans spans={block.spans} />{end}</blockquote>;
        return <p key={index}><Spans spans={block.spans} />{end}</p>;
      })}
      {!blocks.length && typing && <p>{caret}</p>}
    </div>
  );
}

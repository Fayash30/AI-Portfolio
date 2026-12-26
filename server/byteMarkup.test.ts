import assert from "node:assert/strict";
import { test } from "node:test";
import { parseByteMarkup, revealByteMarkup } from "../src/data/byteMarkup.ts";
import type { ByteBlock } from "../src/data/byteMarkup.ts";

function visibleText(blocks: ByteBlock[]) {
  return blocks.map(block => {
    if (block.kind === "code") return block.text;
    if (block.kind === "list") return block.items.map(item => item.map(span => span.text).join("")).join("\n");
    return block.spans.map(span => span.text).join("");
  }).join("\n");
}

const skills = [
  "Huzzah!\nHere’s a quick tour of his skill set:",
  "",
  "- **Languages & fundamentals**: Python, SQL, Java (intermediate), JavaScript, HTML/CSS",
  "- **Agents & retrieval**: LangGraph, LangChain, RAG, Pinecone, ChromaDB, FAISS, Embeddings",
  "- **Applied AI & evaluation**: Gemini, Groq, Prompt engineering, SFT, RLHF",
  "- **Application engineering**: FastAPI, React, Vite, REST APIs",
  "",
  "Feel free to explore his projects for real-world demos!",
].join("\n");

test("format the reported skills response as paragraphs, bold labels and an actual list", () => {
  const blocks = parseByteMarkup(skills);
  assert.equal(blocks.length, 3);
  assert.equal(blocks[0].kind, "paragraph");
  const list = blocks[1];
  assert.equal(list.kind, "list");
  if (list.kind !== "list") throw Error("Missing list");
  assert.equal(list.ordered, false);
  assert.equal(list.items.length, 4);
  assert.deepEqual(list.items[0][0], { kind: "strong", text: "Languages & fundamentals" });
  assert.deepEqual(list.items[1][0], { kind: "strong", text: "Agents & retrieval" });
  assert.ok(!visibleText(blocks).includes("**"));
  assert.equal(blocks[2].kind, "paragraph");
});

test("support headings, numbers, wrapped list entries, quote and inline code", () => {
  const blocks = parseByteMarkup("## A fine quest\n\n2. *Plan*\n  Assess the input\n3. Use `FastAPI`\n\n> Well met!\n\n## C#");
  assert.equal(blocks[0].kind, "heading");
  const list = blocks[1];
  assert.equal(list.kind, "list");
  if (list.kind !== "list") throw Error("Missing numbered list");
  assert.equal(list.start, 2);
  assert.equal(list.ordered, true);
  assert.equal(list.items[0][0].kind, "emphasis");
  assert.ok(list.items[0].some(span => span.text.includes("Assess the input")));
  assert.deepEqual(list.items[1].at(-1), { kind: "code", text: "FastAPI" });
  assert.equal(blocks[2].kind, "quote");
  assert.equal(visibleText([blocks[3]]), "C#");
});

test("model-provided Markdown links and images are plain labels, never destinations", () => {
  const text = visibleText(parseByteMarkup("[Source](javascript:alert(1)) ![Demo](https://example.com/image.png)"));
  assert.equal(text, "Source Demo");
});

test("raw HTML and identifiers remain literal text, not executable nodes", () => {
  const raw = '<img src=x onerror=alert(1)> api_key_name <script>alert(1)</script>';
  const blocks = parseByteMarkup(raw);
  assert.equal(visibleText(blocks), raw);
  assert.ok(blocks.every(block => block.kind === "paragraph"));
});

test("typing starts empty and reveals parsed text without exposing raw bold or bullet markers", () => {
  const blocks = parseByteMarkup(skills);
  assert.deepEqual(revealByteMarkup(blocks, 0), []);
  let previous = "";
  for (const progress of [0.03, 0.09, 0.15, 0.3, 0.5, 0.75, 0.99, 1]) {
    const text = visibleText(revealByteMarkup(blocks, progress));
    assert.ok(text.startsWith(previous));
    assert.ok(!text.includes("**"));
    assert.ok(!text.includes("\n- "));
    previous = text;
  }
  assert.deepEqual(revealByteMarkup(blocks, 1), blocks);
});

test("typing keeps emoji intact rather than splitting surrogate pairs", () => {
  const blocks = parseByteMarkup("**⚔️** Hello");
  assert.equal(visibleText(revealByteMarkup(blocks, 0.01)), "⚔");
  assert.equal(visibleText(revealByteMarkup(blocks, 1)), "⚔️ Hello");
});

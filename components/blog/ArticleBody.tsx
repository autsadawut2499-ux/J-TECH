type Block =
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "p"; text: string };

function parseContent(content: string): Block[] {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let paragraph: string[] = [];

  const flushParagraph = () => {
    const text = paragraph.join(" ").trim();
    if (text) blocks.push({ type: "p", text });
    paragraph = [];
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushParagraph();
      continue;
    }
    if (line.startsWith("### ")) {
      flushParagraph();
      blocks.push({ type: "h3", text: line.slice(4).trim() });
      continue;
    }
    if (line.startsWith("## ")) {
      flushParagraph();
      blocks.push({ type: "h2", text: line.slice(3).trim() });
      continue;
    }
    paragraph.push(line);
  }
  flushParagraph();
  return blocks;
}

export function ArticleBody({ content }: { content: string }) {
  const blocks = parseContent(content);

  return (
    <div className="space-y-5 text-[var(--foreground)] leading-relaxed">
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`;
        if (block.type === "h2") {
          return (
            <h2
              key={key}
              className="pt-2 text-2xl font-bold text-[var(--blue)]"
            >
              {block.text}
            </h2>
          );
        }
        if (block.type === "h3") {
          return (
            <h3
              key={key}
              className="text-xl font-semibold text-[var(--foreground)]"
            >
              {block.text}
            </h3>
          );
        }
        return (
          <p key={key} className="text-base text-[var(--muted)]">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}

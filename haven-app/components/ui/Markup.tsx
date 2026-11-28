"use client";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

// Renders any markdown a bender writes: GitHub-style tables and lists, Obsidian callouts
// (> [!tip]- Title becomes a collapsible box), and [[wikilinks]] shown as plain names.
// Raw HTML in the markdown is never rendered.

type MdNode = { type: string; value?: string; children?: MdNode[]; data?: Record<string, unknown> };

/** Obsidian callouts: "> [!kind]- Title" (collapsed), "+" (open) or neither (a plain box). */
function remarkCallouts() {
  return (tree: MdNode) => {
    const walk = (n: MdNode) => {
      n.children?.forEach(walk);
      if (n.type !== "blockquote") return;
      const p = n.children?.[0];
      const t = p?.type === "paragraph" ? p.children?.[0] : undefined;
      if (!p || !t || t.type !== "text" || !t.value) return;
      const m = /^\[!(\w+)\]([+-]?)[ \t]*([^\n]*)\n?/.exec(t.value);
      if (!m) return;
      t.value = t.value.slice(m[0].length);
      if (!t.value) p.children!.shift();
      if (!p.children!.length) n.children!.shift();
      const kind = m[1].toLowerCase(), fold = m[2], title = m[3] || kind[0].toUpperCase() + kind.slice(1);
      n.children!.unshift({ type: "paragraph", data: { hName: fold ? "summary" : "p", hProperties: { className: "callout-title" } },
        children: [{ type: "text", value: title }] });
      n.data = { hName: fold ? "details" : "aside", hProperties: { className: `callout callout-${kind}`, ...(fold === "+" ? { open: true } : {}) } };
    };
    walk(tree);
  };
}

const wikilinks = (md: string) => md.replace(/!?\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]/g, (_, target, alias) => `*${alias ?? target}*`);

export function Markup({ children }: { children: string }) {
  return (
    <div className="markup">
      <Markdown remarkPlugins={[remarkGfm, remarkCallouts]}
        components={{ a: ({ href, children: c }) => <a href={href} target="_blank" rel="noreferrer noopener">{c}</a> }}>
        {wikilinks(children)}
      </Markdown>
    </div>
  );
}

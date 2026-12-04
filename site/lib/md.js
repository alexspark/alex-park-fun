// A small Markdown renderer for the about.md pages. It has no dependencies.
//
// It supports: headings (#..####), paragraphs, bullet and numbered lists (one level),
// fenced code blocks, tables, block quotes, horizontal rules, `code`, **bold**,
// [links](url), and ![images](url).
// It does not support nested lists or HTML in the Markdown. All text is escaped.

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Do not allow javascript: and similar URLs.
const safeUrl = (url) => (/^\s*(javascript|data|vbscript):/i.test(url) ? "#" : url);

// Text with `code` and **bold**, and bare https:// URLs as links. No [links](url).
function plain(text) {
  // Split out `code` first, so other rules do not change it.
  return text.split(/(`[^`]+`)/).map((part) => {
    if (/^`[^`]+`$/.test(part)) return `<code>${esc(part.slice(1, -1))}</code>`;
    let t = esc(part);
    t = t.replace(/https?:\/\/[^\s<]+[^\s<.,;:)]/g, (url) => `<a href="${url}">${url}</a>`);
    t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    return t;
  }).join("");
}

// Find [links](url) and ![images](url) first. Their labels can hold `code`.
const LINK = /(!?)\[((?:[^\]`]|`[^`]*`)+)\]\(([^)\s]+)\)/g;

function inline(text) {
  let html = "";
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    html += plain(text.slice(last, m.index));
    const [, bang, label, url] = m;
    html += bang
      ? `<img alt="${esc(label)}" src="${esc(safeUrl(url))}">`
      : `<a href="${esc(safeUrl(url))}">${plain(label)}</a>`;
    last = m.index + m[0].length;
  }
  return html + plain(text.slice(last));
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const cells = (row) => row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

const isList = (l) => /^\s*([-*]|\d+\.)\s+/.test(l);
const isBlockStart = (l) => /^(#{1,4}\s|```|>|\|)/.test(l) || isList(l) || /^---+\s*$/.test(l);

export function renderMarkdown(src) {
  const lines = src.replace(/\r\n?/g, "\n").split("\n");
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) { i++; continue; }

    if (line.startsWith("```")) {
      const code = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++; // skip the closing ```
      out.push(`<pre><code>${esc(code.join("\n"))}</code></pre>`);
      continue;
    }

    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const n = h[1].length;
      out.push(`<h${n} id="${slug(h[2])}">${inline(h[2])}</h${n}>`);
      i++;
      continue;
    }

    if (/^---+\s*$/.test(line)) { out.push("<hr>"); i++; continue; }

    if (line.startsWith("|") && /^\|?\s*:?-+/.test(lines[i + 1] || "")) {
      const head = cells(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].startsWith("|")) rows.push(cells(lines[i++]));
      out.push(`<div class="table-wrap"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead>`
        + `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }

    if (line.startsWith(">")) {
      const quote = [];
      while (i < lines.length && lines[i].startsWith(">")) quote.push(lines[i++].replace(/^>\s?/, ""));
      out.push(`<blockquote><p>${inline(quote.join(" "))}</p></blockquote>`);
      continue;
    }

    if (isList(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items = [];
      while (i < lines.length && (isList(lines[i]) || (/^\s+\S/.test(lines[i]) && items.length))) {
        if (isList(lines[i])) items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ""));
        else items[items.length - 1] += " " + lines[i].trim(); // a wrapped line
        i++;
      }
      const tag = ordered ? "ol" : "ul";
      out.push(`<${tag}>${items.map((it) => `<li>${inline(it)}</li>`).join("")}</${tag}>`);
      continue;
    }

    const para = [];
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) para.push(lines[i++]);
    out.push(`<p>${inline(para.join(" "))}</p>`);
  }

  return out.join("\n");
}

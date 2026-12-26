import { CARDS, type Card } from "./data";

const escapeHtml = (text: string) =>
  text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function prompt(text: string) {
  const [, command = "", rest = text] = text.match(/^(\/\S+)?(.*)$/s) ?? [];
  const head = command && `<b>${escapeHtml(command)}</b>`;
  // A newline left in the HTML would be re-read as markdown spacing.
  const body = escapeHtml(rest).replaceAll("\n", "&#10;");
  return `<div class="pd-prompt"><pre><code>${head}${body}</code></pre></div>`;
}

function panel(card: Card) {
  const source = card.source
    ? `<a href="${escapeHtml(card.source)}">Source ↗</a>`
    : "";
  const note = card.note
    ? `<p class="pd-note">${escapeHtml(card.note)}</p>`
    : "";
  const links = card.links
    ? `<ul class="pd-links">${card.links
        .map(
          ({ label, href }) =>
            `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`
        )
        .join("")}</ul>`
    : "";
  return `<div class="pd-card"><div class="pd-head"><p class="pd-title">${escapeHtml(card.title)}</p>${source}</div><p class="pd-about">${escapeHtml(card.about)}</p>${card.prompts.map(prompt).join("")}${note}${links}</div>`;
}

/** The rules that tie each radio to its tab and its card. */
function picked() {
  const each = (rule: (index: number) => string) =>
    CARDS.map((_, i) => `.post-reader .typeset #pd-${i}${rule(i)}`).join(",");
  const tab = (i: number) => `~.pd-tabs label[for="pd-${i}"]`;
  return [
    `${each((i) => `:checked${tab(i)}`)}{border-color:var(--ar-grid);background:var(--rd-bg);color:var(--ar-ink);font-weight:600;box-shadow:0 1px 2px color-mix(in srgb,var(--rd-text) 8%,transparent)}`,
    `${each((i) => `:focus-visible${tab(i)}`)}{outline:2px solid var(--ar-clay);outline-offset:-2px}`,
    `${each((i) => `:checked~.pd-cards>:nth-child(${i + 1})`)}{display:block}`,
  ].join("");
}

/**
 * The prompt cards as plain HTML, written into the post when it is built.
 * Radios switch the cards, so they work without JavaScript.
 */
export default function renderPromptDeck(): string {
  const radios = CARDS.map(
    (_, i) =>
      `<input class="pd-radio" type="radio" name="pd" id="pd-${i}"${i === 0 ? " checked" : ""}>`
  ).join("");
  const tabs = CARDS.map(
    ({ tab }, i) => `<label for="pd-${i}">${escapeHtml(tab)}</label>`
  ).join("");
  return `<div class="pd"><div class="pd-frame" role="group" aria-label="Prompts">${radios}<div class="pd-tabs">${tabs}</div><div class="pd-cards">${CARDS.map(panel).join("")}</div></div><style>${picked()}</style></div>`;
}

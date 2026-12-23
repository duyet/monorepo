/**
 * Marks tables and image-only paragraphs in post HTML, so the stylesheet can
 * size them (see "Wide content" in styles/post-reader.css). CSS alone can not
 * do it: `img:only-child` also matches an image inside a line of text.
 */

/** Scroll box round every table. Also used by the MDX `table` component. */
export const TABLE_CLASS = "post-table";

/** Images in a row this long, with no text between them, become a grid. */
const LONG_RUN = 5;

const IMG = "(?:<a\\b[^>]*>\\s*)?<img\\b[^>]*>(?:\\s*</a>)?";
const IMAGE_PARAGRAPH = `<p>\\s*(?:${IMG}\\s*(?:<br\\s*/?>\\s*)?)+</p>`;
const IMAGE_RUN = new RegExp(`(?:${IMAGE_PARAGRAPH}\\s*)+`, "gi");

const imagesIn = (html: string) => html.match(new RegExp(IMG, "gi")) ?? [];

function layoutImages(run: string): string {
  const all = imagesIn(run);
  if (all.length >= LONG_RUN) {
    return `<div class="img-grid">${all.join("")}</div>\n`;
  }
  return run.replace(new RegExp(IMAGE_PARAGRAPH, "gi"), (paragraph) => {
    const images = imagesIn(paragraph);
    return images.length > 1
      ? `<div class="img-row">${images.join("")}</div>`
      : paragraph.replace("<p>", '<p class="post-media">');
  });
}

/** A cell that reads as a number, a percentage, an Elo or a currency value. */
const NUMERIC = /^[\s$€£¥]?[-–−]?[\d][\d.,\s]*%?$/;

/**
 * Markdown tables of figures get the matrix treatment (aligned numbers,
 * highlighted labels). Prose tables keep the quiet editorial rules.
 */
function isMatrixTable(table: string): boolean {
  const rows = [...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)]
    .map((match) => match[1])
    .slice(1);
  const cells = rows.flatMap((row) =>
    [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)]
      .map((match) =>
        match[1]
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
      )
      .slice(1)
  );
  if (cells.length < 4) return false;
  return (
    cells.filter((cell) => NUMERIC.test(cell)).length / cells.length >= 0.5
  );
}

export function layoutPostMedia(html: string): string {
  return html
    .replace(IMAGE_RUN, layoutImages)
    .replace(
      /<table\b[\s\S]*?<\/table>/gi,
      (table) =>
        `<div class="${TABLE_CLASS}${isMatrixTable(table) ? " post-table--matrix" : ""}">${table}</div>`
    );
}

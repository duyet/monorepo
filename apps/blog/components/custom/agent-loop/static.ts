/** [label, start, width, kind], in percent of one loop. */
type Block = [string, number, number, ("you" | "work")?];

const LANES: [string, Block[]][] = [
  [
    "Comes in",
    [
      ["support email", 1, 11],
      ["new model", 22, 10],
      ["error spike", 84, 10],
    ],
  ],
  [
    "GitHub issues",
    [
      ["bug", 12, 7],
      ["add model", 32, 9],
      ["bug", 94, 6],
    ],
  ],
  [
    "Agent A",
    [
      ["fix the bug", 19, 21, "work"],
      ["fix it again", 54, 11, "work"],
    ],
  ],
  ["Agent B", [["add the model", 41, 21, "work"]]],
  [
    "Deploy",
    [
      ["deploy", 40, 7, "work"],
      ["deploy", 65, 7, "work"],
    ],
  ],
  [
    "Smoke test",
    [
      ["fails", 47, 7, "you"],
      ["passes", 72, 8, "work"],
    ],
  ],
  [
    "Posting",
    [
      ["drafts a post", 62, 11, "work"],
      ["my OK", 73, 7, "you"],
      ["sent", 80, 7, "work"],
    ],
  ],
];

const block = ([label, start, width, kind]: Block) =>
  `<span class="al-block${kind ? ` is-${kind}` : ""}" style="left:${start}%;width:${width}%">${label}</span>`;

/**
 * One turn of the loop, drawn as lanes with a playhead. Plain HTML and CSS:
 * the pause button is a checkbox.
 */
export default function renderAgentLoop(): string {
  const lanes = LANES.map(
    ([name, blocks]) =>
      `<div class="al-lane"><span class="al-name">${name}</span><div class="al-track">${blocks.map(block).join("")}</div></div>`
  ).join("");
  return `<div class="al"><input class="al-pause" type="checkbox" id="al-pause"><label for="al-pause"><span class="al-off">Pause</span><span class="al-on">Play</span></label><div class="al-scroll"><div class="al-lanes">${lanes}<span class="al-head" aria-hidden="true"></span></div></div></div>`;
}

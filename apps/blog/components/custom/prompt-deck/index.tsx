import { type KeyboardEvent, useId, useState } from "react";
import { CARDS } from "./data";
import "./style.css";

function Prompt({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="pd-prompt">
      <pre>
        <code className="hljs language-prompt">{text}</code>
      </pre>
      <button type="button" onClick={copy} aria-live="polite">
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

/** One prompt card at a time, picked by its title. */
export default function PromptDeck() {
  const [picked, setPicked] = useState(0);
  const id = useId();
  const card = CARDS[picked];

  function move(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (picked + step + CARDS.length) % CARDS.length;
    setPicked(next);
    event.currentTarget.querySelectorAll("button")[next]?.focus();
  }

  return (
    <div className="pd">
      <div
        className="pd-tabs"
        role="tablist"
        aria-label="Prompts"
        onKeyDown={move}
      >
        {CARDS.map(({ tab }, index) => (
          <button
            key={tab}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-controls={`${id}-panel`}
            aria-selected={index === picked}
            tabIndex={index === picked ? 0 : -1}
            onClick={() => setPicked(index)}
          >
            {tab}
          </button>
        ))}
      </div>
      <div
        className="pd-card"
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${picked}`}
      >
        <p className="pd-title">
          {card.title}
          {card.source && (
            <span>
              {" ("}
              <a href={card.source}>source</a>
              {")"}
            </span>
          )}
        </p>
        {card.prompts.map((text) => (
          <Prompt key={text} text={text} />
        ))}
        {card.note && (
          <p className="pd-note">
            {card.note}
            {card.links?.map(({ label, href }) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}

import { type FormEvent, type JSX, useEffect, useState } from "react";
import { ArtCanvas } from "../art/ArtCanvas";
import { SITE_ARTS } from "../art/arts";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";

export const SUBSCRIBE_STORAGE_KEY = "duyet.newsletter.subscribed";

export type SubscribeSource = "blog" | "news" | "home";

export interface SubscribeCaptureProps {
  /** blog (default), news, or home — stored with the subscriber. */
  source?: SubscribeSource;
  endpoint?: string;
  variant?: "button" | "inline";
  className?: string;
  /** Fired after a successful subscribe (and when already subscribed on mount is not). */
  onSubscribed?: () => void;
}

type Status = "idle" | "loading" | "done" | "error";

function timezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return "Asia/Ho_Chi_Minh";
  }
}

export function readSubscribed(): boolean {
  try {
    return localStorage.getItem(SUBSCRIBE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function writeSubscribed(): void {
  try {
    localStorage.setItem(SUBSCRIBE_STORAGE_KEY, "1");
  } catch {
    // ignore quota / private mode
  }
}

function SubscribeForm({
  source,
  endpoint,
  onDone,
}: {
  source: SubscribeSource;
  endpoint: string;
  onDone: () => void;
}): JSX.Element {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          lang: "en",
          timezone: timezone(),
          source,
        }),
      });
      if (!res.ok) {
        setStatus("error");
        return;
      }
      writeSubscribed();
      setStatus("done");
      onDone();
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <p className="text-[13px] text-[var(--rd-text-2)]">
        You&apos;re on the list.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap gap-2">
      <input
        aria-label="Email address"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        className="h-9 min-w-0 flex-[1_1_200px] border border-[var(--rd-border-2)] bg-[var(--rd-bg)] px-3 text-[13px] text-[var(--rd-text)] outline-none focus:border-[var(--rd-text)] max-sm:h-11 max-sm:text-base"
      />
      <button
        type="submit"
        disabled={status === "loading"}
        className="h-9 bg-[var(--rd-text)] px-4 text-[13px] font-medium text-[var(--rd-bg)] hover:bg-[var(--rd-text-2)] disabled:opacity-50 max-sm:h-11 max-sm:flex-1"
      >
        {status === "loading" ? "Subscribing…" : "Subscribe"}
      </button>
      {status === "error" && (
        <p className="m-0 w-full text-[12px] text-[var(--rd-down)]">
          Couldn&apos;t subscribe. Try again.
        </p>
      )}
    </form>
  );
}

function SubscribeArtPanel(): JSX.Element {
  return (
    <div className="relative hidden min-h-[16rem] self-stretch sm:block">
      <ArtCanvas art={SITE_ARTS.library} className="absolute inset-0 size-full">
        <div className="relative z-10 flex h-full flex-col justify-end gap-1 bg-[linear-gradient(to_top,rgb(0_0_0/0.55),transparent_62%)] p-5">
          <p className="text-xs text-white/80">duyet.net</p>
          <p className="text-[1.35rem] leading-[1.05] tracking-[-0.03em] text-white">
            Get updates
          </p>
        </div>
      </ArtCanvas>
    </div>
  );
}

/**
 * Small subscribe control. Research: auto-open modals bounce readers;
 * a quiet button + optional inline block converts with less friction.
 */
export function SubscribeCapture({
  source = "blog",
  endpoint = "https://aidr.today/api/subscribe",
  variant = "button",
  className,
  onSubscribed,
}: SubscribeCaptureProps) {
  const [subscribed, setSubscribed] = useState(false);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setSubscribed(readSubscribed());
    setMounted(true);
  }, []);

  function markSubscribed(): void {
    setSubscribed(true);
    onSubscribed?.();
  }

  if (subscribed && variant === "button") return null;

  const triggerClass = `bg-[var(--rd-surface)] px-2.5 py-1 text-[0.8125rem] text-[var(--rd-text)] hover:bg-[var(--rd-surface-2)] ${className ?? ""}`;

  // Radix Dialog crashes SSR here (useRef of null) and Start then paints
  // an empty <main>. Same markup on server and first client paint.
  if (variant === "button" && !mounted) {
    return (
      <button type="button" className={triggerClass}>
        Subscribe
      </button>
    );
  }

  if (variant === "inline") {
    return (
      <div className={`bg-[var(--rd-surface)] p-5 sm:p-6 ${className ?? ""}`}>
        <p className="m-0 mb-1 text-[0.9375rem] font-medium text-[var(--rd-text)]">
          Get updates
        </p>
        <p
          aria-live="polite"
          className="m-0 text-[0.8125rem] leading-[1.6] text-[var(--rd-text-2)]"
        >
          {subscribed ? "You're on the list." : null}
        </p>
        {subscribed ? null : (
          <>
            <p className="m-0 mb-3 text-[0.8125rem] leading-[1.6] text-[var(--rd-text-2)]">
              A note when I publish something worth reading. No dump.
            </p>
            <SubscribeForm
              source={source}
              endpoint={endpoint}
              onDone={markSubscribed}
            />
          </>
        )}
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className={triggerClass}>
          Subscribe
        </button>
      </DialogTrigger>
      <DialogContent
        className="grid w-[min(540px,calc(100vw-2rem))] gap-0 overflow-hidden rounded-lg border-0 bg-[var(--rd-bg)] p-0 shadow-none sm:max-w-[540px] sm:grid-cols-[minmax(168px,0.44fr)_1fr]"
        showCloseButton
      >
        <SubscribeArtPanel />
        <div className="flex flex-col gap-3 p-5 sm:p-6">
          <DialogTitle className="pr-8 text-[15px] font-medium tracking-tight text-[var(--rd-text)]">
            Get updates
          </DialogTitle>
          <DialogDescription className="text-[13px] leading-5 text-[var(--rd-text-2)]">
            Occasional notes when I publish something worth reading.
          </DialogDescription>
          <SubscribeForm
            source={source}
            endpoint={endpoint}
            onDone={() => {
              markSubscribed();
              setOpen(false);
            }}
          />
          <p className="text-[11px] text-[var(--rd-text-3)]">
            Unsubscribe anytime.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

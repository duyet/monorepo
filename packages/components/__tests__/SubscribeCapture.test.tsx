import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createContext, type JSX, type ReactNode, useContext } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SUBSCRIBE_STORAGE_KEY,
  SubscribeCapture,
  writeSubscribed,
} from "../subscribe/SubscribeCapture";

type DialogCtx = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

const MockDialogContext = createContext<DialogCtx | null>(null);

vi.mock("../ui/dialog", () => {
  function Dialog({
    open = false,
    onOpenChange,
    children,
  }: {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    children: ReactNode;
  }) {
    return (
      <MockDialogContext.Provider
        value={{
          open,
          setOpen: (next) => onOpenChange?.(next),
        }}
      >
        {children}
      </MockDialogContext.Provider>
    );
  }

  function DialogTrigger({
    children,
  }: {
    asChild?: boolean;
    children: JSX.Element;
  }) {
    const ctx = useContext(MockDialogContext);
    const label =
      typeof children.props.children === "string"
        ? children.props.children
        : "Subscribe";
    return (
      <button type="button" onClick={() => ctx?.setOpen(true)}>
        {label}
      </button>
    );
  }

  function DialogContent({
    children,
  }: {
    children: ReactNode;
    className?: string;
    showCloseButton?: boolean;
  }) {
    const ctx = useContext(MockDialogContext);
    if (!ctx?.open) return null;
    return <div data-testid="subscribe-dialog">{children}</div>;
  }

  function DialogTitle({
    children,
  }: {
    children: ReactNode;
    className?: string;
  }) {
    return <h2>{children}</h2>;
  }

  function DialogDescription({
    children,
  }: {
    children: ReactNode;
    className?: string;
  }) {
    return <p>{children}</p>;
  }

  return {
    Dialog,
    DialogTrigger,
    DialogContent,
    DialogTitle,
    DialogDescription,
  };
});

describe("SubscribeCapture", () => {
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it("renders a small Subscribe button by default", () => {
    render(<SubscribeCapture />);
    expect(screen.getByRole("button", { name: "Subscribe" })).toBeTruthy();
  });

  it("opens a compact dialog from the button", () => {
    render(<SubscribeCapture />);
    fireEvent.click(screen.getByRole("button", { name: "Subscribe" }));
    expect(screen.getByRole("heading", { name: "Get updates" })).toBeTruthy();
    expect(screen.getByPlaceholderText("you@example.com")).toBeTruthy();
    expect(document.querySelector("[data-slot=art]")).not.toBeNull();
  });

  it("hides the button after a stored subscription", () => {
    writeSubscribed();
    const { container } = render(<SubscribeCapture />);
    expect(container.querySelector("button")).toBeNull();
    expect(localStorage.getItem(SUBSCRIBE_STORAGE_KEY)).toBe("1");
  });

  it("posts email to the subscribe endpoint from the inline form", async () => {
    // Declare the real fetch signature so `mock.calls` is typed as
    // `[input, init]` instead of `[]`. The old `as [string, RequestInit]` cast
    // was unsound and only compiled because tsc never saw this file.
    const fetchMock = vi.fn(
      async (_input: RequestInfo | URL, _init?: RequestInit) =>
        new Response(JSON.stringify({ ok: true }), { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);
    render(<SubscribeCapture variant="inline" source="blog" />);
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { value: "reader@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Subscribe" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [input, init] = fetchMock.mock.calls[0];
    expect(String(input)).toContain("/api/subscribe");
    expect(JSON.parse(String(init?.body))).toMatchObject({
      email: "reader@example.com",
      source: "blog",
    });
    await waitFor(() =>
      expect(screen.queryByPlaceholderText("you@example.com")).toBeNull()
    );
    expect(localStorage.getItem(SUBSCRIBE_STORAGE_KEY)).toBe("1");
  });
});

"use client";

import { cn } from "@duyet/libs/utils";
import { duyetUrls } from "@duyet/urls";
import {
  BarChart3,
  Bot,
  Camera,
  Code,
  MessageCircle,
  Newspaper,
  X,
} from "lucide-react";
import { DuyetMark } from "../site-header/DuyetMark";
import { useEffect } from "react";

export interface AppsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeApp?:
    | "home"
    | "blog"
    | "cv"
    | "insights"
    | "photos"
    | "homelab"
    | "agent";
}

export function AppsDrawer({ isOpen, onClose, activeApp }: AppsDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  const apps = [
    {
      name: "Home",
      key: "home" as const,
      href: duyetUrls.apps.home,
      icon: DuyetMark,
      desc: "Personal portfolio and directory",
    },
    {
      name: "Blog",
      key: "blog" as const,
      href: duyetUrls.apps.blog,
      icon: Newspaper,
      desc: "Technical writing & notes",
    },
    {
      name: "Insights",
      key: "insights" as const,
      href: duyetUrls.apps.insights,
      icon: BarChart3,
      desc: "Analytics & operational dashboards",
    },
    {
      name: "Agent",
      key: "agent" as const,
      href: "https://agents.duyet.net",
      icon: Bot,
      desc: "Personal AI assistant (duyetbot)",
    },
    {
      name: "CV",
      key: "cv" as const,
      href: duyetUrls.apps.cv,
      icon: MessageCircle,
      desc: "Resume & professional experience",
    },
    {
      name: "Photos",
      key: "photos" as const,
      href: duyetUrls.apps.photos,
      icon: Camera,
      desc: "Visual photography showcase",
    },
    {
      name: "Homelab",
      key: "homelab" as const,
      href: duyetUrls.apps.homelab,
      icon: Code,
      desc: "Personal infrastructure documentation",
    },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/30 backdrop-blur-sm transition-opacity duration-300",
          isOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex h-full w-full flex-col border-l border-border bg-background p-6 transition-transform duration-300 ease-in-out sm:max-w-6xl sm:w-[384px]",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <h2 className="text-[1.125rem] font-medium tracking-[-0.01em] text-foreground">
              Navigation
            </h2>
            <p className="text-xs text-muted-foreground">
              Jump to sibling applications
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            aria-label="Close menu"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-6" aria-label="Sibling apps">
          <div className="grid gap-3">
            {apps.map((app) => {
              const Icon = app.icon;
              const isActive = activeApp === app.key;

              return (
                <a
                  key={app.key}
                  href={app.href}
                  className={cn(
                    "group flex items-start gap-4 rounded-xl border p-4 transition-all duration-200",
                    isActive
                      ? "border-[var(--rd-accent)] bg-card text-foreground"
                      : "border-border bg-card text-foreground hover:border-foreground"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors",
                      isActive
                        ? "border-border text-[var(--rd-accent)]"
                        : "border-border text-muted-foreground group-hover:text-foreground"
                    )}
                  >
                    <Icon className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold tracking-tight">
                        {app.name}
                      </span>
                      {isActive && (
                        <span className="inline-flex items-center bg-[var(--rd-accent-bg)] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.04em] text-[var(--rd-accent-ink)]">
                          current
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {app.desc}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-border pt-4 text-center">
          <p className="text-[10px] text-[var(--rd-text-3)]">
            Powered by @duyet/urls · Redesign v2
          </p>
        </div>
      </div>
    </>
  );
}

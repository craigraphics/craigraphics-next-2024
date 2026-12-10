'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink } from 'lucide-react';

interface LinkPreviewProps {
  href: string;
  preview: string;
  title?: string;
  children: React.ReactNode;
}

const CARD_WIDTH = 304;
const CARD_ESTIMATED_HEIGHT = 228;
const VIEWPORT_PADDING = 12;
const GAP = 10;

function formatHost(href: string): string {
  try {
    const url = new URL(href);
    const host = url.hostname.replace(/^www\./, '');
    const path = url.pathname && url.pathname !== '/' ? url.pathname.replace(/\/$/, '') : '';
    return path && path.length <= 28 ? `${host}${path}` : host;
  } catch {
    return href;
  }
}

export default function LinkPreview({ href, preview, title, children }: LinkPreviewProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const tooltipId = useId();

  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ left: number; top: number; placement: 'top' | 'bottom' } | null>(null);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const computePosition = useCallback(() => {
    const el = linkRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const clampedLeft = Math.min(
      Math.max(VIEWPORT_PADDING, centerX - CARD_WIDTH / 2),
      window.innerWidth - CARD_WIDTH - VIEWPORT_PADDING
    );
    const placeAbove = rect.top >= CARD_ESTIMATED_HEIGHT + GAP + VIEWPORT_PADDING;
    const top = placeAbove ? rect.top - GAP : rect.bottom + GAP;
    setCoords({ left: clampedLeft, top, placement: placeAbove ? 'top' : 'bottom' });
  }, []);

  const scheduleOpen = useCallback(
    (delay: number) => {
      clearTimers();
      openTimerRef.current = window.setTimeout(() => {
        computePosition();
        setOpen(true);
      }, delay);
    },
    [clearTimers, computePosition]
  );

  const scheduleClose = useCallback(() => {
    clearTimers();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 90);
  }, [clearTimers]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  useEffect(() => {
    if (!open) return;
    const onScrollOrResize = () => setOpen(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const hostLabel = formatHost(href);

  return (
    <>
      <a
        ref={linkRef}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-describedby={open ? tooltipId : undefined}
        onMouseEnter={() => {
          if (window.matchMedia('(hover: none)').matches) return;
          scheduleOpen(110);
        }}
        onMouseLeave={scheduleClose}
        onFocus={() => scheduleOpen(0)}
        onBlur={scheduleClose}
        className="text-secondary underline underline-offset-4 decoration-secondary/50 hover:decoration-secondary transition-colors"
      >
        {children}
      </a>
      {open &&
        coords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            id={tooltipId}
            role="tooltip"
            style={{
              left: `${coords.left}px`,
              top: `${coords.top}px`,
              width: `${CARD_WIDTH}px`,
              transform: coords.placement === 'top' ? 'translateY(-100%)' : 'translateY(0)',
            }}
            className="pointer-events-none fixed z-50 overflow-hidden rounded-lg border border-border bg-card shadow-2xl shadow-black/40 animate-in fade-in-0 zoom-in-95 duration-150"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt={title ? `Preview of ${title}` : `Preview of ${hostLabel}`}
                width={640}
                height={367}
                className="block h-full w-full object-cover object-top"
              />
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-border/70 bg-card px-3 py-2">
              <div className="min-w-0">
                {title && <div className="truncate text-xs font-semibold text-foreground">{title}</div>}
                <div className="truncate font-mono text-[11px] text-muted-foreground">{hostLabel}</div>
              </div>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

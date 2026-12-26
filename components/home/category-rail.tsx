"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { Category } from "@/lib/types/database";
import { useI18n } from "@/components/i18n/locale-provider";
import { categoryName } from "@/lib/catalog/locale";

const DRAG_LOCK_PX = 8;
const AUTO_SPEED_PX = 46;
const RESUME_MS = 900;

const discMotion =
  "relative size-[88px] overflow-hidden rounded-full shadow-[0_8px_24px_rgb(26_33_30/0.06)] motion-safe:transition-[translate,box-shadow] motion-safe:duration-[var(--motion-micro)] motion-safe:ease-[var(--motion-ease)] md:motion-safe:group-hover:-translate-y-[2px] md:motion-safe:group-focus-visible:-translate-y-[2px]";

function DiscLink({
  href,
  label,
  current,
  clone,
  children,
}: {
  href: string;
  label: string;
  current?: boolean;
  clone?: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      tabIndex={clone ? -1 : undefined}
      draggable={false}
      className="group w-[88px] shrink-0 snap-start text-center"
    >
      <div
        className={cn(
          discMotion,
          current
            ? "ring-2 ring-retail-red"
            : "ring-1 ring-retail-line md:group-hover:ring-2 md:group-focus-visible:ring-2 md:group-hover:ring-retail-red md:group-focus-visible:ring-retail-red",
        )}
      >
        {children}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgb(255_255_255/0.9)]"
        />
      </div>
      <p className="mt-2 line-clamp-2 text-center text-[14px] leading-tight text-retail-ink">{label}</p>
    </Link>
  );
}

function CategoryDisc({
  category,
  current,
  clone,
}: {
  category: Category;
  current?: boolean;
  clone?: boolean;
}) {
  const { locale } = useI18n();
  const image = category.image_url?.trim() || null;
  return (
    <DiscLink href={`/categories/${category.slug}`} label={categoryName(category, locale)} current={current} clone={clone}>
      <div className="absolute inset-0 bg-[#f3f3f3]">
        {image ? <Image src={image} alt="" fill sizes="88px" draggable={false} className="object-cover object-center" /> : null}
      </div>
    </DiscLink>
  );
}

function AllDisc({ current, clone }: { current?: boolean; clone?: boolean }) {
  const { messages } = useI18n();
  return (
    <DiscLink href="/products" label={messages.common.all} current={current} clone={clone}>
      <div className="flex size-full items-center justify-center bg-fog">
        <p className="text-[14px] font-bold tracking-[0.038em] text-retail-ink">{messages.common.all}</p>
      </div>
    </DiscLink>
  );
}

function wrapOffset(offset: number, half: number) {
  if (half <= 0) return 0;
  return ((offset % half) + half) % half;
}

function SlidingCategoryRail({
  dir,
  children,
  clone,
}: {
  dir: "rtl" | "ltr";
  children: ReactNode;
  clone: ReactNode;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const halfRef = useRef(0);
  const pausedRef = useRef(false);
  const hoverRef = useRef(false);
  const draggingRef = useRef(false);
  const suppressClickRef = useRef(false);
  const suppressTimer = useRef(0);
  const resumeTimer = useRef(0);
  const reduceMotionRef = useRef(false);
  const pointerRef = useRef<{
    id: number;
    x: number;
    y: number;
    lastX: number;
    lastT: number;
    vx: number;
    locked: boolean | null;
  } | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      reduceMotionRef.current = media.matches;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const measure = () => {
      halfRef.current = track.scrollWidth / 2;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);

    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const half = halfRef.current;
      if (!reduceMotionRef.current && !pausedRef.current && !hoverRef.current && !draggingRef.current && half > 0) {
        offsetRef.current = wrapOffset(offsetRef.current + AUTO_SPEED_PX * dt, half);
      } else {
        offsetRef.current = wrapOffset(offsetRef.current, half);
      }
      const sign = dir === "rtl" ? 1 : -1;
      track.style.transform = `translate3d(${sign * offsetRef.current}px, 0, 0)`;
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.clearTimeout(resumeTimer.current);
      window.clearTimeout(suppressTimer.current);
    };
  }, [dir]);

  function pauseThenResume() {
    pausedRef.current = true;
    window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => {
      pausedRef.current = false;
    }, RESUME_MS);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (reduceMotionRef.current) return;
    pointerRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      lastT: performance.now(),
      vx: 0,
      locked: null,
    };
    pausedRef.current = true;
    window.clearTimeout(resumeTimer.current);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const start = pointerRef.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (start.locked === null) {
      if (Math.abs(dx) < DRAG_LOCK_PX && Math.abs(dy) < DRAG_LOCK_PX) return;
      start.locked = Math.abs(dx) > Math.abs(dy);
      if (!start.locked) {
        pointerRef.current = null;
        pauseThenResume();
        return;
      }
      draggingRef.current = true;
      suppressClickRef.current = true;
      window.clearTimeout(suppressTimer.current);
      suppressTimer.current = window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 80);
      setDragging(true);
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic pointer events used in tests may not own capture.
      }
    }
    if (!start.locked) return;
    event.preventDefault();
    const now = performance.now();
    const step = event.clientX - start.lastX;
    const dt = Math.max(1, now - start.lastT);
    start.vx = step / dt;
    start.lastX = event.clientX;
    start.lastT = now;
    const sign = dir === "rtl" ? 1 : -1;
    offsetRef.current = wrapOffset(offsetRef.current + step * sign, halfRef.current);
  }

  function endPointer(event: ReactPointerEvent<HTMLDivElement>) {
    const start = pointerRef.current;
    if (!start || start.id !== event.pointerId) return;
    pointerRef.current = null;
    if (start.locked) {
      const sign = dir === "rtl" ? 1 : -1;
      offsetRef.current = wrapOffset(offsetRef.current + start.vx * 180 * sign, halfRef.current);
    }
    draggingRef.current = false;
    setDragging(false);
    pauseThenResume();
  }

  function onClickCapture(event: ReactMouseEvent<HTMLDivElement>) {
    if (!suppressClickRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClickRef.current = false;
  }

  return (
    <div
      className="category-marquee overflow-hidden"
      dir={dir}
      data-dragging={dragging ? "true" : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endPointer}
      onPointerCancel={endPointer}
      onClickCapture={onClickCapture}
      onMouseEnter={() => {
        hoverRef.current = true;
      }}
      onMouseLeave={() => {
        hoverRef.current = false;
      }}
      onFocusCapture={() => {
        hoverRef.current = true;
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) hoverRef.current = false;
      }}
    >
      <div ref={trackRef} className="category-marquee-track flex w-max">
        <div className="category-marquee-group">{children}</div>
        <div className="category-marquee-group" aria-hidden>
          {clone}
        </div>
      </div>
    </div>
  );
}

export function CategoryRail({
  categories,
  activeSlug,
  showAll = false,
  autoSlide = false,
}: {
  categories: Category[];
  activeSlug?: string;
  showAll?: boolean;
  autoSlide?: boolean;
}) {
  const { dir, messages } = useI18n();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ id: number; x: number; scroll: number; moved: boolean } | null>(null);
  const suppressClickRef = useRef(false);
  const suppressTimer = useRef(0);

  useEffect(() => {
    return () => window.clearTimeout(suppressTimer.current);
  }, []);

  function scrollBy(direction: 1 | -1) {
    const el = scrollerRef.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    el.scrollBy({ left: (rtl ? -direction : direction) * 240, behavior });
  }

  function onRailPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const el = scrollerRef.current;
    if (!el) return;
    dragRef.current = { id: event.pointerId, x: event.clientX, scroll: el.scrollLeft, moved: false };
  }

  function onRailPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const el = scrollerRef.current;
    if (!drag || !el || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < DRAG_LOCK_PX) return;
    drag.moved = true;
    suppressClickRef.current = true;
    window.clearTimeout(suppressTimer.current);
    suppressTimer.current = window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 80);
    el.scrollLeft = drag.scroll - dx;
    try {
      el.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic pointer events used in tests may not own capture.
    }
  }

  function onRailPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    dragRef.current = null;
  }

  function onRailClickCapture(event: ReactMouseEvent<HTMLDivElement>) {
    if (!suppressClickRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClickRef.current = false;
  }

  if (categories.length === 0 && !showAll) return null;

  const items = (clone: boolean) => (
    <>
      {showAll ? <AllDisc current={!activeSlug} clone={clone} /> : null}
      {categories.map((category) => (
        <CategoryDisc
          key={`${clone ? "clone" : "item"}-${category.id}`}
          category={category}
          current={!clone && activeSlug === category.slug}
          clone={clone}
        />
      ))}
    </>
  );

  if (autoSlide) {
    return (
      <SlidingCategoryRail dir={dir} clone={items(true)}>
        {items(false)}
      </SlidingCategoryRail>
    );
  }

  return (
    <div className="flex min-w-0 items-start gap-2">
      <div
        ref={scrollerRef}
        className="touch-rail scrollbar-hide flex min-w-0 flex-1 flex-nowrap gap-2.5 overflow-x-auto pt-2 pb-2"
        onPointerDown={onRailPointerDown}
        onPointerMove={onRailPointerMove}
        onPointerUp={onRailPointerUp}
        onPointerCancel={onRailPointerUp}
        onClickCapture={onRailClickCapture}
      >
        {showAll ? <AllDisc current={!activeSlug} /> : null}
        {categories.map((category) => (
          <CategoryDisc key={category.id} category={category} current={activeSlug === category.slug} />
        ))}
      </div>
      <div className="mt-8 hidden shrink-0 gap-1 md:flex">
        <button
          type="button"
          aria-label={messages.product.previous}
          onClick={() => scrollBy(-1)}
          className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-retail-line bg-retail-canvas text-retail-ink"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          aria-label={messages.product.next}
          onClick={() => scrollBy(1)}
          className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-retail-line bg-retail-canvas text-retail-ink"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}

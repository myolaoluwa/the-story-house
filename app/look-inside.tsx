"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X, BookOpen } from "lucide-react";
import Image from "next/image";
import "./look-inside.css";

type Props = {
  title: string;
  heading: string;
  pages: string[];
  pageImages?: string[];
  sampleKind?: "source" | "original";
  genre: string;
  illustration?: { id: string; alt: string };
  studio?: boolean;
};
type Flip = { from: number; to: number; direction: "forward" | "back"; id: number };

export function LookLink() {
  return (
    <a href="#look-inside" className="lookLink">
      <BookOpen aria-hidden size={19} />
      Read a sample
    </a>
  );
}

export default function LookInside({
  title, heading, pages, pageImages, sampleKind, genre, illustration, studio = false,
}: Props) {
  const [spread, setSpread] = useState(0);
  const [flip, setFlip] = useState<Flip | null>(null);
  const flipRef = useRef<Flip | null>(null);
  const nextId = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const inlineStage = useRef<HTMLDivElement>(null);
  const modalStage = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const lastTouch = useRef(0);
  const lastWheel = useRef(0);
  const moveRef = useRef<(direction: number) => boolean>(() => false);
  const sourcePages = !!pageImages?.length;
  const pageCount = sourcePages ? pageImages.length : pages.length + 1;
  const spreadCount = Math.ceil(pageCount / 2);
  const design = illustration
    ? "picture"
    : /Business|Psychology/.test(genre)
      ? "modern"
      : /Poetry|Memoir|Romance/.test(genre)
        ? "lyric"
        : /Crime|Science fiction/.test(genre)
          ? "noir"
          : "classic";

  function move(direction: number) {
    if (flipRef.current) return false;
    const to = Math.max(0, Math.min(spread + direction, spreadCount - 1));
    if (to === spread) return false;
    const next: Flip = {
      from: spread, to, direction: direction > 0 ? "forward" : "back",
      id: ++nextId.current,
    };
    flipRef.current = next;
    setFlip(next);
    return true;
  }
  moveRef.current = move;
  function finishTurn(id: number) {
    if (flipRef.current?.id !== id) return;
    setSpread(flipRef.current.to);
    flipRef.current = null;
    setFlip(null);
  }
  useEffect(() => {
    if (!flip) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => {
      if (flipRef.current?.id !== flip.id) return;
      setSpread(flip.to);
      flipRef.current = null;
      setFlip(null);
    }, reduced ? 0 : 800);
    return () => window.clearTimeout(timer);
  }, [flip]);
  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < 20 || Math.abs(event.deltaX) > Math.abs(event.deltaY))
        return;
      if (flipRef.current) {
        event.preventDefault();
        return;
      }
      const now = Date.now();
      if (now - lastWheel.current < 600) {
        event.preventDefault();
        return;
      }
      if (moveRef.current(event.deltaY > 0 ? 1 : -1)) {
        lastWheel.current = now;
        event.preventDefault();
      }
    };
    const stages = [inlineStage.current, modalStage.current];
    stages.forEach((stage) => stage?.addEventListener("wheel", onWheel, { passive: false }));
    return () => stages.forEach((stage) => stage?.removeEventListener("wheel", onWheel));
  }, []);

  function page(index: number) {
    if (index >= pageCount) return <div className="leaf blankLeaf" aria-hidden="true" />;
    if (sourcePages)
      return (
        <div className="leaf sourceLeaf">
          <Image
            src={pageImages![index]}
            alt={`Page ${index + 1} from ${title}`}
            width={850}
            height={1200}
            sizes="(max-width: 680px) 48vw, 355px"
            loading="eager"
            draggable={false}
          />
        </div>
      );
    if (index === 0)
      return (
        <div className="leaf frontLeaf">
          {illustration && (
            <Image
              src={"/studio/" + illustration.id + ".webp"}
              alt={illustration.alt}
              width={750} height={500} sizes="355px"
              draggable={false}
            />
          )}
          <strong>{title}</strong>
          <span>{genre}</span>
        </div>
      );
    return (
      <div className="leaf">
        {index === 1 ? (
          <>
            <span className="chapterLabel">{studio ? "01" : "Excerpt"}</span>
            <h3>{heading}</h3>
          </>
        ) : (
          <div className="runningHead">{index % 2 ? heading : title}</div>
        )}
        <div className="leafText">{pages[index - 1]}</div>
        <span className="folioNumber">{index}</span>
      </div>
    );
  }
  function pair(index: number) {
    return <div className="readerSpread">{page(index * 2)}{page(index * 2 + 1)}</div>;
  }
  function reader(expanded: boolean) {
    return (
      <div className="readingView" data-design={design}>
        <div
          ref={expanded ? modalStage : inlineStage}
          className="bookStage"
          role="group"
          tabIndex={0}
          aria-label={`${title}, spread ${spread + 1} of ${spreadCount}. Click a page or use the left and right arrow keys to turn.`}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              move(event.key === "ArrowLeft" ? -1 : 1);
            }
          }}
          onClick={(event) => {
            if (Date.now() - lastTouch.current < 500) return;
            const rect = event.currentTarget.getBoundingClientRect();
            move(event.clientX < rect.left + rect.width / 2 ? -1 : 1);
          }}
          onTouchStart={(event) => {
            touch.current = event.touches.length === 1
              ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
              : null;
          }}
          onTouchEnd={(event) => {
            const point = touch.current;
            touch.current = null;
            if (!point) return;
            const dx = event.changedTouches[0].clientX - point.x;
            const dy = event.changedTouches[0].clientY - point.y;
            if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) {
              lastTouch.current = Date.now();
              move(dx < 0 ? 1 : -1);
            }
          }}
        >
          {flip ? (
            <>
              <div className="baseSpread" aria-hidden="true">{pair(flip.from)}</div>
              <div
                className={`revealHalf ${flip.direction}`}
                aria-hidden="true"
              >
                {page(flip.to * 2 + (flip.direction === "forward" ? 1 : 0))}
              </div>
              <div
                key={flip.id}
                className={`turnSheet ${flip.direction}`}
                aria-hidden="true"
                onAnimationEnd={() => finishTurn(flip.id)}
              >
                <div className="turnFace front">
                  {page(flip.from * 2 + (flip.direction === "forward" ? 1 : 0))}
                </div>
                <div className="turnFace reverse">
                  {page(flip.to * 2 + (flip.direction === "forward" ? 0 : 1))}
                </div>
              </div>
            </>
          ) : pair(spread)}
          <span className="bookGutter" aria-hidden="true" />
        </div>
        <p className="spreadCaption">
          {sourcePages ? "Selected interior pages" : spread === 0 ? heading : title}
        </p>
        <div className="readingBar" role="group" aria-label="Page turns">
          <button
            type="button"
            aria-label="Previous spread"
            disabled={spread === 0 || !!flip}
            onClick={() => move(-1)}
          ><ChevronLeft /></button>
          <output aria-live="polite">Spread {spread + 1} of {spreadCount}</output>
          <button
            type="button"
            aria-label="Next spread"
            disabled={spread === spreadCount - 1 || !!flip}
            onClick={() => move(1)}
          ><ChevronRight /></button>
        </div>
        {expanded && <span className="readerFoot">{title}</span>}
      </div>
    );
  }
  return (
    <section id="look-inside" className="insideBook" aria-labelledby="insideTitle" tabIndex={-1}>
      <div className="insideHeading">
        <div>
          <h2 id="insideTitle">Read a sample</h2>
          <span>
            {sampleKind === "source"
              ? "Selected pages from the book"
              : sampleKind === "original"
                ? "Original Story House sample writing"
                : studio ? "Interior design by The Story House" : "Book excerpt"}
          </span>
        </div>
        <button type="button" onClick={() => dialog.current?.showModal()} aria-label="Expand reader">
          <Expand size={18} /><span>Expand</span>
        </button>
      </div>
      {reader(false)}
      <dialog ref={dialog} aria-label={title + " expanded preview"}>
        <button
          className="closeReading"
          type="button"
          aria-label="Close reader"
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              move(event.key === "ArrowLeft" ? -1 : 1);
            }
          }}
          onClick={() => dialog.current?.close()}
        ><X /></button>
        {reader(true)}
      </dialog>
    </section>
  );
}

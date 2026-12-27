"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, PhoneCall } from "lucide-react";
import { covers } from "@/lib/portfolio";
import "./spotlight.css";

export default function Spotlight() {
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = rail.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let touching = false,
      resumeAt = 0;
    function touchStart() {
      touching = true;
    }
    function touchEnd() {
      touching = false;
      resumeAt = performance.now() + 1400;
    }
    let frame = 0,
      last = 0,
      offset = 0,
      visible = false;
    function tick(now: number) {
      if (
        !touching &&
        now > resumeAt &&
        !el.matches(":has(:focus-visible),:active") &&
        last
      ) {
        offset += Math.min(now - last, 60) * 0.028;
        const width = el.firstElementChild!.getBoundingClientRect().width;
        el.scrollLeft = (el.scrollLeft + Math.floor(offset)) % width;
        offset %= 1;
      }
      last = now;
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !media.matches) frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(el);
    el.addEventListener("touchstart", touchStart, { passive: true });
    el.addEventListener("touchend", touchEnd);
    el.addEventListener("touchcancel", touchEnd);
    media.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      el.removeEventListener("touchstart", touchStart);
      el.removeEventListener("touchend", touchEnd);
      el.removeEventListener("touchcancel", touchEnd);
      media.removeEventListener("change", sync);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <section id="spotlight" aria-labelledby="spot-title">
      <div className="spotInner">
        <div>
          <small>Studio spotlight</small>
          <h2 id="spot-title">Book covers by The Story House</h2>
        </div>
        <div className="spotControls">
          <Link href="/portfolio">
            Explore the portfolio <ArrowRight size={18} />
          </Link>
        </div>
      </div>
      <div
        className="spotRail"
        ref={rail}
        onFocus={() => {
          if (rail.current!.scrollLeft >= rail.current!.scrollWidth / 2)
            rail.current!.scrollLeft = 0;
        }}
      >
        {[false, true].map((copy) => (
          <div key={String(copy)} aria-hidden={copy || undefined}>
            {covers.map((item) => (
              <Link
                key={item.id}
                tabIndex={copy ? -1 : 0}
                prefetch={false}
                href={"/portfolio/" + item.id}
              >
                <Image
                  src={"/studio/" + item.id + ".webp"}
                  alt=""
                  width={174}
                  height={261}
                  sizes="174px"
                />
                <strong>{item.title}</strong>
                <span>{item.genre}</span>
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="spotInner spotCall">
        <div>
          <small>Book a consultation</small>
          <h3>What do you want readers to see in your book?</h3>
        </div>
        <Link href="/contact/consultation">
          <PhoneCall size={19} />
          Talk to the studio
        </Link>
      </div>
    </section>
  );
}

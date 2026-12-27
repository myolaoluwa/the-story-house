"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { MessagesSquare, X } from "lucide-react";
import dynamic from "next/dynamic";
import "./customer-search.css";

const SearchPanel = dynamic(() => import("./customer-panel"), {
  loading: () => <p role="status">Opening search…</p>,
});
const publicPages =
  /^\/(?:$|(?:about|authors|books|blog|faq|how-it-works|portfolio|pricing|resources|services|support|testimonials|tools|contact|request-a-quote)(?:\/|$))/;
const subscribe = () => () => {};
export default function CustomerSearch() {
  const path = usePathname();
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  return ready && publicPages.test(path) ? <Launcher key={path} /> : null;
}
function Launcher() {
  const panel = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className="askLaunch"
        aria-label="Search The Story House"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setOpen(true);
          panel.current?.showModal();
        }}
      >
        <MessagesSquare size={26} aria-hidden="true" />
      </button>
      <dialog
        ref={panel}
        className="askWindow"
        aria-labelledby="askTitle"
        onKeyDown={(event) => {
          if (event.key === "Escape" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.currentTarget.close();
          }
        }}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === panel.current || (e.target as Element).closest("a"))
            panel.current?.close();
        }}
      >
        <div className="askInside">
          <div className="askHead">
            <div>
              <span>The Story House</span>
              <h2 id="askTitle">Ask about your book</h2>
            </div>
            <button
              type="button"
              aria-label="Close search"
              onClick={() => panel.current?.close()}
            >
              <X size={22} />
            </button>
          </div>
          {open && <SearchPanel />}
        </div>
      </dialog>
    </>
  );
}

import Link from "next/link";
import Image from "next/image";
import { isJacket } from "@/lib/portfolio";
import { isSuppliedProject } from "@/lib/supplied-portfolio";
import type { StudioPiece } from "@/lib/studio-art";
export default function Gallery({ items }: { items: StudioPiece[] }) {
  return (
    <div className="folioGrid">
      {items.map((item) => {
        const narrow = isJacket(item);
        return (
          <Link
            key={item.id}
            className={narrow ? "portrait" : "landscape"}
            href={"/portfolio/" + item.id}
            prefetch={false}
          >
            <Image
              src={"/studio/" + item.id + ".webp"}
              alt=""
              width={narrow ? 174 : 374}
              height={261}
              sizes={
                narrow
                  ? "(max-width:680px) 44vw, 200px"
                  : "(max-width:680px) 90vw, 420px"
              }
            />
            <strong>{item.title}</strong>
            <span>{item.genre}</span>
            <span>{item.craft}</span>
            {!isSuppliedProject(item.id) && <span>Studio concept</span>}
          </Link>
        );
      })}
    </div>
  );
}

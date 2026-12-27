"use client";
import Image from "next/image";
import { useState } from "react";
export default function Preview({
  jacket,
  id,
  alt,
}: {
  jacket: boolean;
  id: string;
  alt: string;
}) {
  const [book, setBook] = useState(false);
  return (
    <div className="folioPreview">
      <div className={jacket ? (book ? "cover3d" : "coverFlat") : "folioWide"}>
        <Image
          priority
          src={"/studio/" + id + ".webp"}
          alt={alt}
          width={jacket ? 340 : 900}
          height={jacket ? 510 : 600}
          sizes={jacket ? "340px" : "(max-width:800px) 90vw,620px"}
        />
      </div>
      {jacket && (
        <div className="folioViews">
          {["Flat cover", "3D book"].map((label, i) => (
            <button
              key={label}
              aria-pressed={book === !!i}
              onClick={() => setBook(!!i)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

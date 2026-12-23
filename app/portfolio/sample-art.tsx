import Image from "next/image";
import coast from "@/public/story-coast.png";
import type { WorkSample } from "@/lib/work-samples";

export default function SampleArt({
  sample,
  decorative = true,
}: {
  sample: WorkSample;
  decorative?: boolean;
}) {
  if (sample.label === "Cover design")
    return (
      <div className="work-art cover-art" aria-hidden={decorative || undefined}>
        <div className="cover-design">
          <span>A NOVEL</span>
          <strong>
            Beyond the
            <br />
            Headland
          </strong>
          <Image src={coast} alt="" sizes="(max-width: 760px) 60vw, 300px" />
        </div>
      </div>
    );
  if (sample.label === "Typesetting")
    return (
      <div className="work-art type-art" aria-hidden={decorative || undefined}>
        <div className="printed-page">
          <small>CHAPTER ONE</small>
          <strong>The Last Light</strong>
          <p>
            The tide had taken the lower steps. From the house above the
            harbour, Mara watched the fishing boats turn for home.
          </p>
          <p>
            One by one their lamps came on. Across the bay the headland stayed
            dark.
          </p>
          <small>1</small>
        </div>
      </div>
    );
  return (
    <div className="work-art edit-art" aria-hidden={decorative || undefined}>
      <div>
        <small>MANUSCRIPT EXCERPT</small>
        <p>
          <del>Every night at dusk,</del> my father <del>used to light</del>{" "}
          <ins>lit</ins> the lamp <ins>at dusk.</ins>
        </p>
        <p>Three months after we buried him, he missed a night.</p>
      </div>
    </div>
  );
}

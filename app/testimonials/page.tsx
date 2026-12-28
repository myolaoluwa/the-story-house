import { pageMeta } from "@/lib/site";
import { directory } from "../discovery";
export const metadata = {
  ...pageMeta("/testimonials", "Author stories"),
  robots: { index: false },
};
export default directory("testimonials");

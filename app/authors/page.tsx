import { pageMeta } from "@/lib/site";
import { directory } from "../discovery";
export const metadata = {
  ...pageMeta("/authors", "Authors"),
  robots: { index: false },
};
export default directory("authors");

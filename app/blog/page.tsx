import { pageMeta } from "@/lib/site";
import { directory } from "../discovery";
export const metadata = {
  ...pageMeta("/blog", "Publishing guides and interviews"),
  robots: { index: false },
};
export default directory("blog");

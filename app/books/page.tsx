import { pageMeta } from "@/lib/site";
import { directory } from "../discovery";
export const metadata = {
  ...pageMeta("/books", "Books"),
  robots: { index: false },
};
export default directory("books");

import Desk, { type Props } from "@/app/team/dashboard";
export const metadata = { robots: { index: false, follow: false } };
export default function Page(props: Props) {
  return <Desk area="scout" {...props} />;
}

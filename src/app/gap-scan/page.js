import GapScan from "./GapScan";

export const metadata = {
  title: "Gap Scan (pilot) | Radical Thinking",
  description: "See the gap between what you intend and what your homepage actually communicates.",
  robots: { index: false, follow: false },
};

export default function GapScanPage() {
  return <GapScan />;
}

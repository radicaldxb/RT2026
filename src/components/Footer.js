import Link from "next/link";
import Image from "next/image";
import BackToTop from "@/components/BackToTop";
import MotionButton from "@/components/MotionButton";
import { LINKEDIN_URL, chatHref } from "@/lib/offer";
import { trackAttrs } from "@/lib/trackAttrs";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      ["Services", "/services"],
      ["How we work", "/how-we-work"],
      ["Selected work", "/work"],
    ],
  },
  {
    title: "Studio",
    links: [
      ["About us", "/about"],
      ["Insights", "/insights"],
      ["Intelligence", "/intelligence"],
    ],
  },
];

export default function Footer() {
  return (
    <footer className="rt-footer">
      <div className="rt-footer-links">
        <div className="rt-signature">
          <Image src="/logos/RT-Logo-New.svg" alt="" width={92} height={85} data-rt-footer-logo="" unoptimized />
          <div>
            <b>Radical Thinking</b>
            <span>Dubai, UAE · Since 2009</span>
          </div>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="rt-label rt-footer-title">{column.title}</p>
            <ul>
              {column.links.map(([label, href]) => (
                <li key={href}><Link href={href}>{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
        <nav aria-label="Connect">
          <p className="rt-label rt-footer-title">Connect</p>
          <ul>
            <li>
              <Link href={chatHref("footer", "footer")} {...trackAttrs("agent_start", { entry: "footer" })}>Contact us</Link>
            </li>
            <li>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" {...trackAttrs("contact_click", { entry: "footer-linkedin" })}>
                LinkedIn
              </a>
            </li>
          </ul>
        </nav>
        <div className="rt-footer-buttons">
          <BackToTop />
          <MotionButton />
        </div>
      </div>
      <div className="rt-legal">
        <span>© 2026 Radical Thinking Web Design L.L.C · DET Licence 714580</span>
        <Link href="/privacy-policy">Privacy</Link>
        <Link href="/terms-of-use">Terms of use</Link>
      </div>
    </footer>
  );
}

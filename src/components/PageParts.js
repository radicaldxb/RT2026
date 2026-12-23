import Link from "next/link";
import Image from "next/image";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

export const COLORS = ["#1acdeb", "#e18949", "#6b17da"];

/** Background, header, main content and footer shared by every inner page. */
export function PageShell({ children, className = "" }) {
  return (
    <div className="rt-page">
      <a className="rt-skip" href="#main">Skip to content</a>
      <div className="rt-fog" aria-hidden />
      <Nav />
      <main id="main" tabIndex={-1} className={`rt-main ${className}`}>{children}</main>
      <Footer />
    </div>
  );
}

export function PageHero({ label, title, mark, children }) {
  return (
    <div className="rt-hero">
      <div>
        <span className="rt-eyebrow">{label}</span>
        <h1>{title}</h1>
        {children}
      </div>
      <div className="rt-art" aria-hidden>
        <Image src="/Images/site/spirograph.svg" alt="" width={450} height={450} unoptimized priority />
        <span>{mark}</span>
      </div>
    </div>
  );
}

/** Linked rows. Each item: href, title, text, symbol, color, id and optional tracking attributes. */
export function LinkRows({ items }) {
  return (
    <ul className="rt-rows">
      {items.map((item) => (
        <li key={item.href} id={item.id}>
          <Link href={item.href} className="rt-row" {...item.track}>
            <span className="rt-symbol" style={{ color: item.color }} aria-hidden>{item.symbol}</span>
            <h3 className="rt-h3">{item.title}</h3>
            <p>{item.text}</p>
            <span className="rt-round" aria-hidden>↗</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Three columns. Uses formula symbols when supplied, numbers otherwise. */
export function Columns({ items }) {
  return (
    <div className="rt-grid">
      {items.map((item, index) => (
        <div className="rt-cell" key={item.title} id={item.id}>
          <span className="rt-symbol" style={{ color: COLORS[index % 3] }} aria-hidden>
            {item.symbol || `0${index + 1}`}
          </span>
          <h3 className="rt-h3">{item.title}</h3>
          <p>{item.text}</p>
          {item.link ? (
            <Link className="rt-link" href={item.link.href} {...item.link.track}>{item.link.label}</Link>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export function SectionHead({ id, title, link }) {
  return (
    <div className="rt-section-head">
      <h2 className="rt-h2" id={id}>{title}</h2>
      {link ? <Link className="rt-link" href={link.href}>{link.label}</Link> : null}
    </div>
  );
}

/** Closing block with one or two next steps. */
export function EndCap({ title, primary, secondary, children }) {
  return (
    <section className="rt-endcap">
      <h2 className="rt-h3">{title}</h2>
      {children}
      <div className="rt-actions">
        {[primary, secondary].filter(Boolean).map((action, index) => (
          <Link key={action.label} href={action.href} className={`rt-btn${index === 0 ? " rt-btn-dark" : ""}`} {...action.track}>
            {action.label} <span aria-hidden>↗</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

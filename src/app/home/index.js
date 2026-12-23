import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Testimonials from "@/components/Testimonials";
import ProjectGrid from "@/components/ProjectGrid";
import { Columns, LinkRows, SectionHead } from "@/components/PageParts";
import { formatDate } from "@/lib/dates";
import { HOW_STEPS, SERVICES } from "@/lib/offer";
import { trackAttrs } from "@/lib/trackAttrs";
import { articles } from "@/app/insights/articles";
import { PROJECT_CARDS } from "@/app/work/projectCards";
import Journey from "./Journey";

const SELECTED_WORK = ["kfas-1001-inventions", "payment-partners", "1001-inventions-games"];

export default function Home() {
  const selected = SELECTED_WORK.map((slug) => PROJECT_CARDS.find((item) => item.slug === slug));
  const recent = [...articles]
    .sort((a, b) => String(b.publishedDate).localeCompare(String(a.publishedDate)))
    .slice(0, 3);

  return (
    <div className="rt-page">
      <a className="rt-skip" href="#more">Skip to services and work</a>
      <div className="rt-fog" aria-hidden />
      <Nav fixed />
      <main>
        <Journey />

        <div id="more" tabIndex={-1} className="rt-main rt-home-links">
          <section aria-labelledby="home-services">
            <SectionHead id="home-services" title="Services" link={{ href: "/services", label: "All services" }} />
            <LinkRows
              items={SERVICES.map((service) => ({
                href: service.href,
                title: service.name,
                text: service.question,
                symbol: service.symbol,
                color: service.color,
                track: trackAttrs("service_select", { service: service.id, entry: "home-services" }),
              }))}
            />
          </section>

          <section className="rt-section" aria-labelledby="home-work">
            <SectionHead id="home-work" title="Selected work" link={{ href: "/work", label: "All work" }} />
            <ProjectGrid items={selected} entry="home-selected-work" />
          </section>

          <Testimonials />

          <section className="rt-section" aria-labelledby="home-how">
            <SectionHead id="home-how" title="We start inside the box" link={{ href: "/how-we-work", label: "How we work" }} />
            <Columns items={HOW_STEPS} />
          </section>

          <section aria-labelledby="home-insights">
            <SectionHead id="home-insights" title="Recent insights" link={{ href: "/insights", label: "All insights" }} />
            <ul className="rt-rows">
              {recent.map((article) => (
                <li key={article.slug}>
                  <Link className="rt-row rt-row-text" href={`/insights/${article.slug}`}>
                    <h3 className="rt-h3">{article.title}</h3>
                    <p>{formatDate(article.publishedDate)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}

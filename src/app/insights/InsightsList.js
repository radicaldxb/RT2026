import Link from "next/link";
import Image from "next/image";
import { EndCap, PageHero, PageShell } from "@/components/PageParts";
import { formatDate } from "@/lib/dates";
import { serviceChatHref, SERVICES } from "@/lib/offer";
import { trackAttrs } from "@/lib/trackAttrs";

export default function InsightsList({ articles = [] }) {
  const sorted = [...articles].sort((a, b) => String(b.publishedDate).localeCompare(String(a.publishedDate)));
  const ai = SERVICES.find((service) => service.id === "ai");

  return (
    <PageShell>
      <PageHero label="Insights" title={<>Radical <em>thoughts.</em></>} mark="T²">
        <p>Field notes for people deciding what to build, what to change and where AI is worth the effort.</p>
      </PageHero>
      <ul className="rt-projects">
        {sorted.map((article) => (
          <li key={article.slug}>
            <Link href={`/insights/${article.slug}`} className="rt-project">
              <span className="rt-project-img" style={{ display: "block" }}>
                <Image src={article.image} alt="" fill sizes="(max-width: 570px) 89vw, (max-width: 850px) 44vw, 380px" />
              </span>
              <small>
                {formatDate(article.publishedDate)} · {article.readTime}
              </small>
              <h2 className="rt-h3">{article.title}</h2>
              <p>{article.description}</p>
              {article.author ? <p className="rt-byline">By {article.author}</p> : null}
            </Link>
          </li>
        ))}
      </ul>
      <EndCap
        title="Have a workflow in mind?"
        primary={{ label: "Explore an AI pilot", href: ai.href, track: trackAttrs("service_select", { service: "ai", entry: "insights" }) }}
        secondary={{ label: ai.cta, href: serviceChatHref(ai, "insights"), track: trackAttrs("agent_start", { service: "ai", entry: "insights" }) }}
      />
    </PageShell>
  );
}

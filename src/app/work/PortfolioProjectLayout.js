import Link from "next/link";
import Image from "next/image";
import ShareButtons from "@/components/ShareButtons";
import { COLORS, EndCap, PageShell } from "@/components/PageParts";
import { SERVICES, chatHref } from "@/lib/offer";
import { SITE_URL } from "@/lib/siteEntity";
import { trackAttrs } from "@/lib/trackAttrs";
import BackToWork from "./BackToWork";
import { FORMULA_STORY, getCatalogueEntry, projectEyebrow } from "./projectMeta";

const FORMULA_PARTS = [
  ["creative", "Creative"],
  ["experience", "Experience"],
  ["technology", "Technology²"],
  ["result", "Bold idea"],
];
const SECTION_COLORS = [COLORS[1], COLORS[0], COLORS[2]];

const AUSTABILITY = {
  "austability-branding": "Identity",
  "austability-web": "Website",
  "austability-video": "Film",
};

function Definitions({ items }) {
  return (
    <dl>
      {items.map(([label, text]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

function Section({ index, title, children }) {
  return (
    <section className="rt-case-section">
      <h2 className="rt-h2">
        <b style={{ color: SECTION_COLORS[index % 3] }} aria-hidden>0{index + 1}</b>
        {title}
      </h2>
      <div className="rt-case-body">{children}</div>
    </section>
  );
}

function FactValue({ fact }) {
  if (fact.label !== "URL") return fact.value;
  return (
    <a className="rt-link" href={fact.value.startsWith("http") ? fact.value : `https://${fact.value}`} target="_blank" rel="noopener noreferrer">
      {fact.value}
    </a>
  );
}

/** One layout for every case. Sections appear only when the project has content for them. */
export default function PortfolioProjectLayout({ project }) {
  const { slug } = project;
  const entry = getCatalogueEntry(slug);
  const story = FORMULA_STORY[slug] || {};
  const formula = FORMULA_PARTS.filter(([key]) => story[key]).map(([key, label]) => [label, story[key]]);
  const service = SERVICES.find((item) => item.id === entry.services[0]);
  const end = project.end || {
    title: "Working on something similar?",
    text: "Tell us what you want to change. You can also ask about this project.",
    cta: "Start a conversation",
    starter: `I’d like to know more about ${project.title}.`,
    serviceCta: service.name,
  };

  const sections = [
    project.challenge && { title: "The challenge", body: <p>{project.challenge}</p> },
    project.solution && {
      title: "Our thinking",
      body: (
        <>
          <p>{project.solution}</p>
          {formula.length ? <Definitions items={formula} /> : null}
          {(project.gallery || []).map((image) => (
            <figure key={image.src}>
              <Image className="rt-gallery-img" src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(max-width: 860px) 89vw, 768px" />
              <figcaption>{image.caption}</figcaption>
            </figure>
          ))}
          {project.process ? (
            <>
              <h3 className="rt-h3">How an enquiry moves</h3>
              <ol>{project.process.map((step) => <li key={step}>{step}</li>)}</ol>
            </>
          ) : null}
          {project.sample ? (
            <details>
              <summary>{project.sample.title}</summary>
              <p>{project.sample.note}</p>
              <p>{project.sample.intro}</p>
              <Definitions items={project.sample.steps.map((step) => [step.label, step.text])} />
            </details>
          ) : null}
        </>
      ),
    },
    project.testing && { title: "What we’re testing", body: <p>{project.testing}</p> },
    project.outcome && {
      title: "The outcome",
      body: (
        <>
          <p>{project.outcome}</p>
          {project.limitations ? (
            <>
              <h3 className="rt-h3">Known limitations</h3>
              <ul className="rt-bullets">{project.limitations.map((item) => <li key={item}>{item}</li>)}</ul>
            </>
          ) : null}
        </>
      ),
    },
  ].filter(Boolean);

  const links = [
    project.live && { href: project.live, label: "Visit the website" },
    project.youtubeId && { href: `https://www.youtube.com/watch?v=${project.youtubeId}`, label: project.videoCtaLabel || "Watch on YouTube" },
  ].filter(Boolean);
  const siblings = AUSTABILITY[slug] ? Object.entries(AUSTABILITY).filter(([other]) => other !== slug) : [];

  return (
    <PageShell className="rt-case">
      <BackToWork />
      <article>
        <p className="rt-eyebrow">{projectEyebrow(slug).join("\u00a0 / \u00a0")}</p>
        <h1>{project.title}</h1>
        <p>{project.description}</p>

        <figure>
          <div className="rt-project-img">
            <Image src={project.image} alt={project.imageAlt || `${project.title} project image`} fill sizes="(max-width: 860px) 89vw, 768px" priority />
            {project.stamp ? <Image className="rt-stamp" src="/logos/RT-Logo-New.svg" alt="" width={46} height={42} unoptimized /> : null}
          </div>
          {project.imageCaption ? <figcaption>{project.imageCaption}</figcaption> : null}
        </figure>

        {project.overview && project.overview !== project.description ? <p className="rt-overview">{project.overview}</p> : null}

        {sections.map((section, index) => (
          <Section key={section.title} index={index} title={section.title}>{section.body}</Section>
        ))}

        {project.facts?.length ? (
          <section className="rt-case-section" aria-labelledby="facts-heading">
            <h2 className="rt-h2" id="facts-heading">Key facts</h2>
            <dl className="rt-facts">
              {project.facts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd><FactValue fact={fact} /></dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        {links.length ? (
          <div className="rt-actions">
            {links.map((link) => (
              <a key={link.href} className="rt-btn" href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>
            ))}
          </div>
        ) : null}

        {siblings.length ? (
          <p className="rt-small">
            More work for Austability:{" "}
            {siblings.map(([other, label], index) => (
              <span key={other}>
                {index ? " · " : ""}
                <Link className="rt-link" href={`/work/${other}`} {...trackAttrs("case_study_click", { project: other, entry: slug })}>{label}</Link>
              </span>
            ))}
          </p>
        ) : null}
      </article>

      <EndCap
        title={end.title}
        primary={{
          label: end.cta,
          href: chatHref(slug, "portfolio", end.starter),
          track: trackAttrs("agent_start", { project: slug, entry: "case-study" }),
        }}
        secondary={{
          label: end.serviceCta,
          href: service.href,
          track: trackAttrs("service_select", { service: service.id, entry: `case-${slug}` }),
        }}
      >
        <p>{end.text}</p>
      </EndCap>
      <div className="rt-share">
        <ShareButtons title={project.title} url={`${SITE_URL}/work/${slug}`} />
      </div>
    </PageShell>
  );
}

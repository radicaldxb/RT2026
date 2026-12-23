import Image from "next/image";
import Link from "next/link";
import { Columns, EndCap, PageHero, PageShell, SectionHead } from "@/components/PageParts";

const KEY_FACTS = [
  { label: "Founded", value: "2009, Dubai, UAE" },
  { label: "Founder", value: "Stephan van Wijk" },
  { label: "Location", value: "Dubai, United Arab Emirates. Working globally." },
  { label: "Commercial licence", value: "DET Commercial Licence 714580 (Radical Thinking Web Design L.L.C), licensed since 2014." },
  {
    label: "Past clients",
    value:
      "Microsoft, HP, Lenovo, UAE Ministry of Finance, UAE Ministry of Economy, Netherlands Government, 1001 Inventions, Payment Partners, AI Networks, and others.",
  },
  { label: "Services", value: "Brand strategy & identity, websites & digital experiences, AI pilots & automation.", href: "/services", link: "See services" },
];

export default function About() {
  return (
    <PageShell>
      <PageHero label="About · Since 2009" title={<>The thinking<br /><em>behind RT.</em></>} mark="RT">
        <p>
          Stephan van Wijk founded Radical Thinking in Dubai in 2009. We work globally on brand identities, digital experiences and practical uses of AI.
        </p>
      </PageHero>

      <Columns
        items={[
          { symbol: "C", title: "Creative", text: "Which idea deserves attention?" },
          { symbol: "Ex", title: "Experience", text: "What should someone feel, understand or do?" },
          { symbol: "T²", title: "Technology²", text: "What can we make easier, more useful or more consistent?" },
        ]}
      />

      <section aria-labelledby="story-heading" className="rt-prose">
        <SectionHead id="story-heading" title="Our story" />
        <p>
          Radical Thinking did not start in 2009. It started in 2005, when a university intern walked into Microsoft’s Dubai office and made
          himself impossible to forget. Four years later, freshly graduated and newly arrived in a city still shaking off the 2008 crash,
          that network opened the first doors. Microsoft, HP, Lenovo. Not bad for someone who had never had a proper job.
        </p>
        <p>
          The crash that wiped out agencies became the launch platform. No overhead, no bloat, just sharp thinking and fast execution. For
          over a decade the agency punched above its weight, always at the front of the technology curve, building for some of the biggest
          tech brands in the region.
        </p>
        <p>
          Then AI arrived. And it changed everything. Not the tools, the questions. Radical Thinking runs on a different principle now.
          Senior thinking, delivered with the right mix of creative, experience, and technology for each problem. Lean by design. Focused by
          choice. Built to solve the kind of problems that do not have off-the-shelf answers.
        </p>
      </section>

      <section className="rt-section" aria-labelledby="founder-heading">
        <SectionHead id="founder-heading" title="Founder" />
        <div className="rt-founder">
          <Image src="/Images/Stephanvanwijk.webp" alt="Stephan van Wijk, founder of Radical Thinking" width={220} height={220} sizes="220px" />
          <div className="rt-prose">
            <h3 className="rt-h3">Stephan van Wijk</h3>
            <p>
              Founder and principal of Radical Thinking. Twenty years of senior digital work across the Middle East, delivering strategy,
              experience, and technology for governments, ministries, and enterprise clients.
            </p>
            <p>
              Career highlights include work on the E-Dirham programme with the UAE Ministry of Finance, the EnergyAI programme, and most
              recently Associate Director of Digital Engagement at EPAM. Additional projects with Microsoft, HP, Lenovo, 1001 Inventions, the
              Netherlands Government, the UAE Ministry of Economy, and others.
            </p>
            <p>
              <a className="rt-link" href="https://www.linkedin.com/in/stephanvanwijk" target="_blank" rel="noopener noreferrer">
                Stephan on LinkedIn
              </a>
            </p>
          </div>
        </div>
      </section>

      <section className="rt-section rt-prose" aria-labelledby="vision-heading">
        <SectionHead id="vision-heading" title="What we believe" />
        <p>
          Bold ideas should not be limited by team size or budget. Senior thinking, applied with the right tools, should be able to solve
          problems that used to require whole floors of specialists. Lean does not mean small. It means focused, senior, and directly
          accountable for the outcome.
        </p>
      </section>

      <section className="rt-section" aria-labelledby="facts-heading">
        <SectionHead id="facts-heading" title="Key facts" />
        <dl className="rt-facts rt-facts-page">
          {KEY_FACTS.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>
                {fact.value}
                {fact.href ? <>{" "}<Link className="rt-link" href={fact.href}>{fact.link}</Link></> : null}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <EndCap
        title="See where the thinking leads."
        primary={{ label: "View selected work", href: "/work" }}
        secondary={{ label: "How we work", href: "/how-we-work" }}
      />
    </PageShell>
  );
}

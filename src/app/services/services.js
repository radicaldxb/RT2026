import JsonLd from "@/components/JsonLd";
import { ORG_REF } from "@/lib/siteEntity";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import SoftBackground from "@/components/SoftBackground";
import { trackAttrs } from "@/lib/trackAttrs";
import Link from "next/link";
import { robotoSlab, serif } from "@/lib/fonts";
import { FORMULA, SERVICES, chatHref } from "@/lib/offer";

export default function Services() {
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Radical Thinking services",
    itemListElement: SERVICES.map((service, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Service",
        name: service.name,
        serviceType: service.name,
        description: service.body,
        provider: ORG_REF,
        url: `https://radical-thinking.net${service.href}`,
      },
    })),
  };

  return (
    <main className="relative flex flex-col w-full min-h-screen overflow-x-clip">
      <span className={robotoSlab.className} hidden aria-hidden />
      <JsonLd data={serviceSchema} />

      <div className="fixed inset-0 z-0 pointer-events-none gradient-background">
        <SoftBackground />
      </div>

      <Nav />

      <div className="relative z-10 w-full px-4 py-14 md:py-20 pt-24 md:pt-28">
        <div className="max-w-5xl mx-auto">
          <header className="mb-10 md:mb-14">
            <span className="block text-xs font-semibold tracking-[0.22em] uppercase text-[#8a8780] mb-2">Services</span>
            <h1
              className="text-[clamp(1.75rem,3.5vw,2.75rem)] font-bold text-black tracking-tight leading-[1.1]"
              style={serif}
            >
              Brand, digital experiences and AI, organised by {FORMULA.equation}
            </h1>
            <p className="text-base text-gray-600 leading-relaxed mt-4 max-w-[680px]">
              A service is a way into the formula. A project may draw on several elements, and you can commission just one.
              You can ask for advice, commission a project or choose ongoing support for any of the three.
            </p>
            <nav aria-label="Services on this page" className="mt-6">
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {SERVICES.map((service) => (
                  <li key={service.id}>
                    <a href={`#${service.id}`} className="underline underline-offset-4 decoration-black/20 hover:decoration-black">
                      {service.symbol} · {service.name}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </header>

          <div className="space-y-14 md:space-y-20">
            {SERVICES.map((service) => (
              <article key={service.id} id={service.id} className="scroll-mt-28 border-t-2 pt-6 md:pt-8" style={{ borderColor: service.color }}>
                <p className="text-sm font-semibold mb-2" style={{ color: service.color }}>
                  {service.symbol} · {service.element}
                </p>
                <h2 className="text-[clamp(1.5rem,3vw,2.25rem)] font-bold text-black leading-snug" style={serif}>
                  {service.name}
                </h2>
                <p className="mt-4 text-lg md:text-xl text-black leading-snug" style={serif}>
                  “{service.question}”
                </p>
                <p className="mt-4 text-base text-gray-600 leading-relaxed max-w-3xl">{service.body}</p>

                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-[#8a8780] mb-2">Typical outputs</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm md:text-base text-gray-700">
                      {service.outputs.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                  <dl className="space-y-4 text-sm md:text-base text-gray-600 leading-relaxed">
                    <div>
                      <dt className="font-semibold text-black">What you provide</dt>
                      <dd>{service.clientProvides}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-black">What you receive</dt>
                      <dd>{service.receives}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-black">Where the work ends</dt>
                      <dd>{service.ends}</dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-8">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-[#8a8780] mb-3">Proof</h3>
                  <ul className="space-y-2">
                    {service.proof.map((item) => (
                      <li key={item.href} className="text-sm md:text-base">
                        <Link
                          href={item.href}
                          className="text-black underline underline-offset-4"
                          {...trackAttrs("case_study_click", {
                            project: item.href.replace("/work/", ""),
                            service: service.id,
                            entry: "services",
                          })}
                        >
                          {item.label}
                        </Link>
                        <span className="text-gray-600"> · {item.note}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {service.relatedStory ? (
                  <p className="mt-6 text-sm md:text-base text-gray-600">
                    {service.relatedStory.text}{" "}
                    {service.relatedStory.links.map((link, index) => (
                      <span key={link.href}>
                        {index > 0 ? " · " : ""}
                        <Link href={link.href} className="text-black underline underline-offset-4">{link.label}</Link>
                      </span>
                    ))}
                  </p>
                ) : null}

                <div className="mt-6 border-l-2 pl-4" style={{ borderColor: service.color }}>
                  <h3 className="text-sm font-semibold text-black mb-1">How another part of the formula strengthens it</h3>
                  <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                    {service.connection.text}{" "}
                    {service.connection.links.map((link) => (
                      <Link key={link.href} href={link.href} className="text-black underline underline-offset-4">
                        {link.label}
                      </Link>
                    ))}
                  </p>
                </div>

                <Link
                  href={chatHref(service.chatRef, "services")}
                  className="mt-8 inline-flex items-center justify-center px-7 py-3.5 bg-black text-white rounded-full text-xs font-semibold uppercase tracking-widest hover:opacity-85 transition-opacity"
                  {...trackAttrs("agent_start", { service: service.id, entry: service.chatRef })}
                >
                  {service.cta}
                </Link>
              </article>
            ))}
          </div>

          <div className="mt-16 md:mt-20 pt-10 border-t border-[#e8e4dc]">
            <h2 className="text-[clamp(1.35rem,2.5vw,1.75rem)] font-bold text-black leading-snug" style={serif}>
              Need advice, a team to deliver a project or ongoing support?
            </h2>
            <Link href="/how-we-work#ways-to-work" className="mt-4 inline-block text-sm font-semibold uppercase tracking-widest text-black underline underline-offset-4">
              See ways to work together →
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}

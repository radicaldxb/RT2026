import JsonLd from "@/components/JsonLd";
import { notFound } from "next/navigation";
import PortfolioProjectLayout from "../PortfolioProjectLayout";
import {
  buildWorkProjectJsonLd,
  buildWorkProjectMetadata,
  getWorkProject,
  getWorkProjectFacts,
  getWorkProjectOverview,
} from "../projectUtils";
import { portfolio } from "../projects";

export function generateStaticParams() {
  return portfolio.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = getWorkProject(slug);
  if (!project) return { title: "Project Not Found" };
  return buildWorkProjectMetadata(project);
}

export default async function WorkProjectPage({ params }) {
  const { slug } = await params;
  const project = getWorkProject(slug);
  if (!project) notFound();

  const enrichedProject = {
    ...project,
    overview: getWorkProjectOverview(project),
    facts: getWorkProjectFacts(project),
  };

  return (
    <>
      <PortfolioProjectLayout project={enrichedProject} />
      <JsonLd data={buildWorkProjectJsonLd(project)} />
    </>
  );
}

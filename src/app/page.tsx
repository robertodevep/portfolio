/**
 * Rôle : page d'accueil — assemble les sections dans l'ordre du récit :
 * qui je suis → ce que je sais faire → où → quoi → ce que j'ai mutualisé
 * → mes projets personnels → contact.
 */
import { getShowcaseProjects } from "@/lib/projects";
import { getCvHref } from "@/lib/cv";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { Libraries } from "@/components/sections/Libraries";
import { PersonalProjects } from "@/components/sections/PersonalProjects";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";

export default function HomePage() {
  return (
    <>
      <Hero cvHref={getCvHref()} />
      <About />
      <Skills />
      <Experience />
      <Projects projects={getShowcaseProjects()} />
      <Libraries />
      <PersonalProjects />
      <Contact />
    </>
  );
}

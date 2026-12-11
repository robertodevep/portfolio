/**
 * Rôle : compétences techniques, présentées comme un arbre qui pousse.
 *
 * Pas de jauge ni de pourcentage : chaque branche porte une catégorie de
 * compétences, et ses « feuilles » sont les projets du portfolio qui les
 * utilisent réellement (preuve plutôt que note). Les données sont
 * calculées ici, côté serveur, puis passées à l'arbre (composant client).
 */
import { skillGroups } from "@/data/skills";
import { getProjectsUsingSkill } from "@/lib/projects";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SkillTree, type TreeGroup } from "@/components/skills/SkillTree";

/* Les racines de l'arbre : le socle commun à tout le reste. */
const foundations = ["HTML5", "CSS3", "JavaScript", "TypeScript"];

export function Skills() {
  const groups: TreeGroup[] = skillGroups.map((group) => {
    const skills = group.skills.map((name) => ({
      name,
      projects: getProjectsUsingSkill(name).map((project) => project.name),
    }));
    // Projets distincts utilisant au moins une compétence du groupe.
    const projects = new Map<string, { name: string; slug: string }>();
    for (const name of group.skills) {
      for (const project of getProjectsUsingSkill(name)) projects.set(project.slug, { name: project.name, slug: project.slug });
    }
    return { id: group.id, title: group.title, description: group.description, skills, projects: [...projects.values()] };
  });

  return (
    <section id="competences" aria-labelledby="skills-title" className="relative border-y border-line bg-bg-soft/60 py-28 md:py-40">
      <div className="container-page">
        <SectionHeading
          id="skills-title"
          index="02"
          eyebrow="Compétences"
          title={
            <>
              Une boîte à outils <span className="serif-em text-ink-muted">qui a grandi en production.</span>
            </>
          }
          intro="Faites défiler : l'arbre pousse depuis ses fondations. Chaque branche est un domaine, et ses feuilles sont les projets de ce portfolio où j'ai utilisé ces technologies."
        />

        <SkillTree groups={groups} foundations={foundations} />
      </div>
    </section>
  );
}

/**
 * Tests : src/components/libraries/EcosystemDiagram.tsx — schéma interactif.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { EcosystemDiagram } from "@/components/libraries/EcosystemDiagram";
import { ecosystem } from "@/data/libraries";

const nodes = ecosystem.layers.flatMap((layer) => layer.nodes);

function nodeElement(label: string) {
  return screen.getByText(label).parentElement as HTMLElement;
}

describe("EcosystemDiagram", () => {
  it("affiche chaque nœud de l'écosystème", () => {
    render(<EcosystemDiagram />);
    for (const node of nodes) expect(screen.getByText(node.label)).toBeInTheDocument();
  });

  it("un nœud avec fiche est un lien vers cette fiche", () => {
    render(<EcosystemDiagram />);
    for (const node of nodes.filter((n) => n.slug)) {
      expect(screen.getByRole("link", { name: new RegExp(node.label) })).toHaveAttribute("href", `/projets/${node.slug}`);
    }
  });

  it("un nœud sans fiche reste atteignable au clavier", () => {
    render(<EcosystemDiagram />);
    for (const node of nodes.filter((n) => !n.slug)) {
      expect(nodeElement(node.label)).toHaveAttribute("tabindex", "0");
    }
  });

  it("trace une liaison par lien déclaré", () => {
    const { container } = render(<EcosystemDiagram />);
    expect(container.querySelectorAll("svg g")).toHaveLength(ecosystem.links.length);
  });

  it("au survol, met en évidence le nœud et ses voisins, et estompe les autres", () => {
    render(<EcosystemDiagram />);
    const focus = "rn-step-form";
    const focusNode = nodes.find((n) => n.id === focus)!;
    const neighbours = new Set(
      ecosystem.links.flatMap((l) => (l.from === focus ? [l.to] : l.to === focus ? [l.from] : [])),
    );

    fireEvent.mouseEnter(nodeElement(focusNode.label));
    for (const node of nodes) {
      const element = nodeElement(node.label);
      if (node.id === focus || neighbours.has(node.id)) expect(element).toHaveClass("opacity-100");
      else expect(element).toHaveClass("opacity-30");
    }

    fireEvent.mouseLeave(nodeElement(focusNode.label));
    for (const node of nodes) expect(nodeElement(node.label)).toHaveClass("opacity-100");
  });

  it("le focus clavier produit la même mise en évidence", () => {
    render(<EcosystemDiagram />);
    const target = nodes[nodes.length - 1];
    fireEvent.focus(nodeElement(target.label));
    expect(nodeElement(target.label)).toHaveClass("scale-[1.04]");
    fireEvent.blur(nodeElement(target.label));
    expect(nodeElement(target.label)).not.toHaveClass("scale-[1.04]");
  });

  it("explique la lecture du schéma et ses couches", () => {
    render(<EcosystemDiagram />);
    expect(screen.getByText(/Une flèche = « dépend de »/)).toBeInTheDocument();
    for (const layer of ecosystem.layers) expect(screen.getAllByText(layer.label).length).toBeGreaterThan(0);
  });
});

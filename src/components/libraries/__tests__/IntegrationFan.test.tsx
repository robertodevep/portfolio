/**
 * Tests : src/components/libraries/IntegrationFan.tsx — bibliothèque → applications.
 */
import { render, screen } from "@testing-library/react";
import { IntegrationFan } from "@/components/libraries/IntegrationFan";
import type { Integration } from "@/types";

const integrations: Integration[] = [
  { app: "AfrikOss", note: "Parcours d'abonnement", verification: "verified" },
  { app: "Nofia", note: "Formulaires de collecte", verification: "partial" },
  { app: "AfrikPay", note: "Prévu", verification: "declared" },
];

describe("IntegrationFan", () => {
  it("affiche le nom de la bibliothèque", () => {
    render(<IntegrationFan library="rnStepForm" integrations={integrations} />);
    expect(screen.getByText("rnStepForm")).toBeInTheDocument();
  });

  it("liste chaque application intégratrice avec sa note", () => {
    render(<IntegrationFan library="rnStepForm" integrations={integrations} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    for (const item of integrations) {
      expect(screen.getByText(item.app)).toBeInTheDocument();
      expect(screen.getByText(item.note, { exact: false })).toBeInTheDocument();
    }
  });

  it("annonce le niveau de vérification aux lecteurs d'écran", () => {
    render(<IntegrationFan library="rnStepForm" integrations={integrations} />);
    expect(screen.getByText("(constaté dans le code)")).toHaveClass("sr-only");
    expect(screen.getByText("(partiellement constaté)")).toBeInTheDocument();
    expect(screen.getByText("(déclaré)")).toBeInTheDocument();
  });

  it("gère une liste vide", () => {
    render(<IntegrationFan library="Canal Auto" integrations={[]} />);
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });
});

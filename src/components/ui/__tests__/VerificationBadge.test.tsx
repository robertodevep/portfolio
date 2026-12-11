/**
 * Tests : src/components/ui/VerificationBadge.tsx — origine des informations.
 */
import { render, screen } from "@testing-library/react";
import { VerificationBadge } from "@/components/ui/VerificationBadge";
import { verificationLabels } from "@/lib/projects";

describe("VerificationBadge", () => {
  it.each(["verified", "partial", "declared"] as const)("affiche le libellé du niveau %s", (value) => {
    render(<VerificationBadge value={value} />);
    expect(screen.getByText(verificationLabels[value].label)).toBeInTheDocument();
  });

  it("n'affiche pas la description par défaut", () => {
    render(<VerificationBadge value="verified" />);
    expect(screen.queryByText(verificationLabels.verified.description)).not.toBeInTheDocument();
  });

  it("affiche la description avec withDescription", () => {
    render(<VerificationBadge value="partial" withDescription />);
    expect(screen.getByText(verificationLabels.partial.description)).toBeInTheDocument();
  });

  it("utilise une pastille de couleur différente selon le niveau", () => {
    const { container, rerender } = render(<VerificationBadge value="verified" />);
    expect(container.querySelector("[aria-hidden]")).toHaveClass("bg-accent-2");
    rerender(<VerificationBadge value="partial" />);
    expect(container.querySelector("[aria-hidden]")).toHaveClass("bg-accent");
    rerender(<VerificationBadge value="declared" />);
    expect(container.querySelector("[aria-hidden]")).toHaveClass("bg-ink-faint");
  });
});

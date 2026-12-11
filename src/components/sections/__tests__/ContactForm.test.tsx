/**
 * Tests : src/components/sections/ContactForm.tsx — formulaire de contact.
 *
 * L'appel réseau vers /api/contact est simulé (fetch).
 */
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ContactForm } from "@/components/sections/ContactForm";

const fetchMock = jest.fn();
beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock as unknown as typeof fetch;
});

function jsonResponse(status: number, body: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => body } as Response;
}

const fields = () => ({
  name: screen.getByLabelText("Nom"),
  email: screen.getByLabelText("E-mail"),
  subject: screen.getByLabelText(/Sujet/),
  message: screen.getByLabelText("Message"),
});

async function fillValid() {
  const { name, email, subject, message } = fields();
  await userEvent.type(name, "Ada Lovelace");
  await userEvent.type(email, "ada@example.com");
  await userEvent.type(subject, "Collaboration");
  await userEvent.type(message, "Bonjour, j'aimerais discuter d'un projet mobile.");
}

const submit = () => userEvent.click(screen.getByRole("button", { name: /Envoyer le message/ }));

describe("ContactForm — affichage", () => {
  it("affiche les quatre champs avec leurs libellés et le bouton d'envoi", () => {
    render(<ContactForm />);
    const { name, email, subject, message } = fields();
    expect(name).toHaveAttribute("autocomplete", "name");
    expect(email).toHaveAttribute("type", "email");
    expect(subject).toBeInTheDocument();
    expect(message.tagName).toBe("TEXTAREA");
    expect(screen.getByText("Optionnel")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Envoyer le message/ })).toHaveAttribute("type", "submit");
  });

  it("cache le champ piège aux visiteurs et au clavier", () => {
    const { container } = render(<ContactForm />);
    const trap = container.querySelector("input[name='company']") as HTMLInputElement;
    expect(trap).toHaveAttribute("tabindex", "-1");
    expect(trap.closest("[aria-hidden]")).toHaveAttribute("aria-hidden", "true");
  });
});

describe("ContactForm — validation côté navigateur", () => {
  it("bloque l'envoi d'un formulaire vide et affiche les erreurs", async () => {
    render(<ContactForm />);
    await submit();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByText("Indiquez votre nom.")).toBeInTheDocument();
    expect(screen.getByText("Adresse e-mail invalide.")).toBeInTheDocument();
    expect(screen.getByText(/au moins 20 caractères/)).toBeInTheDocument();
  });

  it("relie chaque erreur à son champ (aria-invalid, aria-describedby)", async () => {
    render(<ContactForm />);
    await submit();
    const { name } = fields();
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAccessibleDescription("Indiquez votre nom.");
  });

  it("place le focus sur le premier champ en erreur", async () => {
    render(<ContactForm />);
    await userEvent.type(fields().name, "Ada");
    await submit();
    expect(fields().email).toHaveFocus();
  });

  it("met à jour les erreurs pendant la saisie, après une première tentative", async () => {
    render(<ContactForm />);
    await submit();
    await userEvent.type(fields().name, "Ada");
    expect(screen.queryByText("Indiquez votre nom.")).not.toBeInTheDocument();
    expect(fields().name).not.toHaveAttribute("aria-invalid");
  });

  it("n'affiche pas d'erreur pendant la saisie avant la première tentative", async () => {
    render(<ContactForm />);
    await userEvent.type(fields().email, "pas-un-email");
    expect(screen.queryByText("Adresse e-mail invalide.")).not.toBeInTheDocument();
  });
});

describe("ContactForm — envoi", () => {
  it("envoie les données en JSON à /api/contact", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { ok: true }));
    render(<ContactForm />);
    await fillValid();
    await submit();

    expect(fetchMock).toHaveBeenCalledWith("/api/contact", expect.objectContaining({ method: "POST" }));
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toEqual({
      name: "Ada Lovelace",
      email: "ada@example.com",
      subject: "Collaboration",
      message: "Bonjour, j'aimerais discuter d'un projet mobile.",
      company: "",
    });
  });

  it("affiche l'état d'envoi et désactive le bouton pendant la requête", async () => {
    let resolve: (value: Response) => void = () => {};
    fetchMock.mockReturnValue(new Promise<Response>((r) => (resolve = r)));
    render(<ContactForm />);
    await fillValid();
    await submit();

    const button = screen.getByRole("button", { name: /Envoi en cours/ });
    expect(button).toBeDisabled();
    resolve(jsonResponse(200, { ok: true }));
    await screen.findByText("Message envoyé");
  });

  it("affiche un succès et vide le formulaire", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { ok: true }));
    render(<ContactForm />);
    await fillValid();
    await submit();

    expect(await screen.findByText("Message envoyé")).toBeInTheDocument();
    const { name, email, message } = fields();
    expect(name).toHaveValue("");
    expect(email).toHaveValue("");
    expect(message).toHaveValue("");
    expect(screen.getByRole("status")).toHaveTextContent("Merci");
  });

  it.each([
    [503, { error: "not_configured" }, "Envoi bientôt disponible"],
    [429, { error: "rate_limited" }, "Trop de messages"],
    [502, { error: "send_failed" }, "Envoi impossible"],
    [500, {}, "Envoi impossible"],
  ])("réponse %i : affiche « %s »", async (status, body, title) => {
    fetchMock.mockResolvedValue(jsonResponse(status, body));
    render(<ContactForm />);
    await fillValid();
    await submit();
    expect(await screen.findByText(title)).toBeInTheDocument();
    // Le formulaire n'est pas vidé en cas d'échec.
    expect(fields().name).toHaveValue("Ada Lovelace");
  });

  it("affiche les erreurs de champs renvoyées par le serveur", async () => {
    fetchMock.mockResolvedValue(jsonResponse(422, { error: "validation", fields: { email: "Adresse refusée par le serveur." } }));
    render(<ContactForm />);
    await fillValid();
    await submit();
    expect(await screen.findByText("Adresse refusée par le serveur.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Envoyer le message/ })).toBeEnabled();
  });

  it("affiche une erreur si le réseau est coupé", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    render(<ContactForm />);
    await fillValid();
    await submit();
    expect(await screen.findByText("Envoi impossible")).toBeInTheDocument();
  });

  it("affiche une erreur si la réponse n'est pas du JSON", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500, json: async () => Promise.reject(new SyntaxError("bad")) } as unknown as Response);
    render(<ContactForm />);
    await fillValid();
    await submit();
    await waitFor(() => expect(screen.getByText("Envoi impossible")).toBeInTheDocument());
  });
});

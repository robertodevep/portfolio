/**
 * Tests : src/app/api/contact/route.ts — POST /api/contact.
 *
 * Gmail (nodemailer) et Resend (fetch) sont simulés : aucun e-mail réel
 * n'est envoyé. Le module est rechargé avant chaque test pour repartir
 * d'une limitation de débit vierge.
 *
 * @jest-environment node
 */

const sendMail = jest.fn();
const createTransport = jest.fn(() => ({ sendMail }));
jest.mock("nodemailer", () => ({ __esModule: true, default: { createTransport: (...args: unknown[]) => createTransport(...(args as [])) } }));

type RouteModule = typeof import("../route");

const validBody = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  subject: "Collaboration",
  message: "Bonjour, j'aimerais discuter d'un projet mobile avec vous.",
};

const ENV_KEYS = ["GMAIL_USER", "GMAIL_APP_PASSWORD", "RESEND_API_KEY", "CONTACT_TO_EMAIL", "CONTACT_FROM_EMAIL"] as const;
const savedEnv: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>> = {};

let ipCounter = 0;
/** Construit une requête POST ; chaque appel utilise une IP différente par défaut. */
function request(body: unknown, ip = `10.0.0.${++ipCounter}`) {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": `${ip}, 192.168.0.1` },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

let POST: RouteModule["POST"];
const fetchMock = jest.fn();

beforeEach(async () => {
  for (const key of ENV_KEYS) {
    savedEnv[key] = process.env[key];
    delete process.env[key];
  }
  sendMail.mockReset().mockResolvedValue({ messageId: "1" });
  createTransport.mockClear();
  fetchMock.mockReset();
  global.fetch = fetchMock as unknown as typeof fetch;
  jest.spyOn(console, "error").mockImplementation(() => {});
  // Module rechargé à neuf : la limitation de débit repart de zéro.
  await jest.isolateModulesAsync(async () => {
    ({ POST } = await import("../route"));
  });
});

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (savedEnv[key] === undefined) delete process.env[key];
    else process.env[key] = savedEnv[key];
  }
});

function configureGmail() {
  process.env.GMAIL_USER = "moi@gmail.com";
  process.env.GMAIL_APP_PASSWORD = "abcd efgh ijkl mnop";
}

describe("POST /api/contact — requêtes invalides", () => {
  it("répond 400 si le corps n'est pas du JSON", async () => {
    const response = await POST(request("pas du json"));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "invalid_json" });
  });

  it("répond 422 avec le détail des champs invalides", async () => {
    configureGmail();
    const response = await POST(request({ name: "A", email: "faux", message: "court" }));
    expect(response.status).toBe(422);
    const data = await response.json();
    expect(data.error).toBe("validation");
    expect(Object.keys(data.fields).sort()).toEqual(["email", "message", "name"]);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("fait semblant d'accepter un robot (champ piège rempli) sans rien envoyer", async () => {
    configureGmail();
    const response = await POST(request({ ...validBody, company: "Spam SA" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(sendMail).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("POST /api/contact — configuration", () => {
  it("répond 503 not_configured sans aucun service", async () => {
    const response = await POST(request(validBody));
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "not_configured" });
  });

  it("répond 503 si Gmail est incomplet (mot de passe manquant)", async () => {
    process.env.GMAIL_USER = "moi@gmail.com";
    const response = await POST(request(validBody));
    expect(response.status).toBe(503);
  });

  it("répond 503 avec Resend mais sans destinataire", async () => {
    process.env.RESEND_API_KEY = "re_test";
    const response = await POST(request(validBody));
    expect(response.status).toBe(503);
  });
});

describe("POST /api/contact — envoi via Gmail", () => {
  it("envoie le message et répond 200", async () => {
    configureGmail();
    const response = await POST(request(validBody));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it("retire les espaces du mot de passe d'application", async () => {
    configureGmail();
    await POST(request(validBody));
    expect(createTransport).toHaveBeenCalledWith({
      service: "gmail",
      auth: { user: "moi@gmail.com", pass: "abcdefghijklmnop" },
    });
  });

  it("envoie à GMAIL_USER par défaut, avec Répondre vers le visiteur", async () => {
    configureGmail();
    await POST(request(validBody));
    const mail = sendMail.mock.calls[0][0];
    expect(mail.to).toBe("moi@gmail.com");
    expect(mail.from).toContain("<moi@gmail.com>");
    expect(mail.replyTo).toBe('"Ada Lovelace" <ada@example.com>');
    expect(mail.subject).toBe("[Portfolio] Collaboration");
    expect(mail.text).toContain("De : Ada Lovelace <ada@example.com>");
    expect(mail.text).toContain(validBody.message);
  });

  it("utilise CONTACT_TO_EMAIL quand il est défini", async () => {
    configureGmail();
    process.env.CONTACT_TO_EMAIL = "boite@exemple.fr";
    await POST(request(validBody));
    expect(sendMail.mock.calls[0][0].to).toBe("boite@exemple.fr");
  });

  it("met un sujet par défaut quand il est vide", async () => {
    configureGmail();
    await POST(request({ ...validBody, subject: "   " }));
    expect(sendMail.mock.calls[0][0].subject).toBe("[Portfolio] Nouveau message depuis le portfolio");
  });

  it("nettoie les espaces et retire les guillemets du nom affiché", async () => {
    configureGmail();
    await POST(request({ ...validBody, name: '  Jean "JJ" Dupont  ', email: "  jj@example.com " }));
    const mail = sendMail.mock.calls[0][0];
    expect(mail.replyTo).toBe('"Jean JJ Dupont" <jj@example.com>');
    expect(mail.text).toContain('De : Jean "JJ" Dupont <jj@example.com>');
  });

  it("répond 502 et journalise l'erreur si Gmail refuse", async () => {
    configureGmail();
    sendMail.mockRejectedValueOnce(new Error("Invalid login"));
    const response = await POST(request(validBody));
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "send_failed" });
    expect(console.error).toHaveBeenCalled();
  });

  it("privilégie Gmail quand Gmail et Resend sont configurés", async () => {
    configureGmail();
    process.env.RESEND_API_KEY = "re_test";
    await POST(request(validBody));
    expect(sendMail).toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("POST /api/contact — envoi via Resend", () => {
  beforeEach(() => {
    process.env.RESEND_API_KEY = "re_test";
    process.env.CONTACT_TO_EMAIL = "moi@gmail.com";
  });

  it("appelle l'API Resend avec la clé et le message", async () => {
    fetchMock.mockResolvedValue(new Response("{}", { status: 200 }));
    const response = await POST(request(validBody));
    expect(response.status).toBe(200);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers.Authorization).toBe("Bearer re_test");
    const payload = JSON.parse(init.body);
    expect(payload).toMatchObject({
      to: ["moi@gmail.com"],
      reply_to: "ada@example.com",
      subject: "[Portfolio] Collaboration",
    });
  });

  it("utilise l'expéditeur de test si CONTACT_FROM_EMAIL est vide", async () => {
    process.env.CONTACT_FROM_EMAIL = "";
    fetchMock.mockResolvedValue(new Response("{}", { status: 200 }));
    await POST(request(validBody));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).from).toBe("Portfolio <onboarding@resend.dev>");
  });

  it("utilise CONTACT_FROM_EMAIL quand il est renseigné", async () => {
    process.env.CONTACT_FROM_EMAIL = "Contact <contact@mondomaine.dev>";
    fetchMock.mockResolvedValue(new Response("{}", { status: 200 }));
    await POST(request(validBody));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).from).toBe("Contact <contact@mondomaine.dev>");
  });

  it("répond 502 si Resend refuse l'envoi", async () => {
    fetchMock.mockResolvedValue(new Response("forbidden", { status: 403 }));
    const response = await POST(request(validBody));
    expect(response.status).toBe(502);
    expect(console.error).toHaveBeenCalled();
  });
});

describe("POST /api/contact — limitation du débit", () => {
  it("accepte 5 messages par IP puis répond 429", async () => {
    configureGmail();
    for (let i = 0; i < 5; i += 1) {
      expect((await POST(request(validBody, "1.2.3.4"))).status).toBe(200);
    }
    const blocked = await POST(request(validBody, "1.2.3.4"));
    expect(blocked.status).toBe(429);
    expect(await blocked.json()).toEqual({ error: "rate_limited" });
    expect(sendMail).toHaveBeenCalledTimes(5);
  });

  it("compte séparément chaque adresse IP", async () => {
    configureGmail();
    for (let i = 0; i < 5; i += 1) await POST(request(validBody, "1.1.1.1"));
    expect((await POST(request(validBody, "2.2.2.2"))).status).toBe(200);
  });

  it("libère l'IP après 10 minutes", async () => {
    configureGmail();
    const now = jest.spyOn(Date, "now").mockReturnValue(1_000_000);
    for (let i = 0; i < 5; i += 1) await POST(request(validBody, "3.3.3.3"));
    expect((await POST(request(validBody, "3.3.3.3"))).status).toBe(429);

    now.mockReturnValue(1_000_000 + 10 * 60 * 1000 + 1);
    expect((await POST(request(validBody, "3.3.3.3"))).status).toBe(200);
  });

  it("ne compte pas les messages invalides ni les robots", async () => {
    configureGmail();
    for (let i = 0; i < 10; i += 1) await POST(request({ ...validBody, email: "faux" }, "4.4.4.4"));
    for (let i = 0; i < 10; i += 1) await POST(request({ ...validBody, company: "x" }, "4.4.4.4"));
    expect((await POST(request(validBody, "4.4.4.4"))).status).toBe(200);
  });
});

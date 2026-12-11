/**
 * Tests : src/components/providers/SpotlightTracker.tsx — position du
 * curseur transmise aux cartes [data-spotlight].
 */
import { act, render } from "@testing-library/react";
import { SpotlightTracker } from "@/components/providers/SpotlightTracker";
import { mediaPreferences } from "@/test/browser-mocks";

function addCard(rect: Partial<DOMRect>) {
  const card = document.createElement("div");
  card.setAttribute("data-spotlight", "");
  card.getBoundingClientRect = () =>
    ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0, toJSON: () => ({}), ...rect }) as DOMRect;
  document.body.appendChild(card);
  return card;
}

let frames: FrameRequestCallback[] = [];
beforeEach(() => {
  frames = [];
  jest.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
    frames.push(cb);
    return frames.length;
  });
  jest.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
  Object.defineProperty(window, "innerHeight", { configurable: true, value: 800 });
});
afterEach(() => {
  document.body.innerHTML = "";
});

/** jsdom ne transmet pas clientX/clientY aux PointerEvent : on envoie un MouseEvent « pointermove ». */
function pointerMove(clientX: number, clientY: number) {
  window.dispatchEvent(new MouseEvent("pointermove", { clientX, clientY }));
}

function flushFrame() {
  act(() => {
    const pending = frames;
    frames = [];
    pending.forEach((cb) => cb(0));
  });
}

describe("SpotlightTracker", () => {
  it("ne rend rien de visible", () => {
    const { container } = render(<SpotlightTracker />);
    expect(container).toBeEmptyDOMElement();
  });

  it("donne à chaque carte la position du curseur relative à elle-même", () => {
    const card = addCard({ left: 100, top: 50, bottom: 250 });
    render(<SpotlightTracker />);
    pointerMove(130, 70);
    flushFrame();
    expect(card.style.getPropertyValue("--mx")).toBe("30px");
    expect(card.style.getPropertyValue("--my")).toBe("20px");
  });

  it("regroupe plusieurs mouvements dans une seule frame", () => {
    addCard({ left: 0, top: 0, bottom: 100 });
    render(<SpotlightTracker />);
    pointerMove(1, 1);
    pointerMove(2, 2);
    pointerMove(3, 3);
    expect(frames).toHaveLength(1);
  });

  it("ignore les cartes très éloignées de l'écran", () => {
    const far = addCard({ left: 0, top: 5000, bottom: 5200 });
    render(<SpotlightTracker />);
    pointerMove(10, 10);
    flushFrame();
    expect(far.style.getPropertyValue("--mx")).toBe("");
  });

  it("ne fait rien sur un écran tactile (pas de survol)", () => {
    mediaPreferences.hover = false;
    const card = addCard({ left: 0, top: 0, bottom: 100 });
    render(<SpotlightTracker />);
    pointerMove(10, 10);
    expect(frames).toHaveLength(0);
    expect(card.style.getPropertyValue("--mx")).toBe("");
  });

  it("retire son écouteur au démontage", () => {
    const card = addCard({ left: 0, top: 0, bottom: 100 });
    const { unmount } = render(<SpotlightTracker />);
    unmount();
    pointerMove(10, 10);
    flushFrame();
    expect(card.style.getPropertyValue("--mx")).toBe("");
  });
});

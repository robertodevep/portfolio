/**
 * Rôle : simulations des API navigateur absentes de jsdom.
 *
 * IntersectionObserver est contrôlable depuis les tests : chaque
 * observateur créé est mémorisé, et `triggerIntersection` permet de
 * simuler l'entrée (ou la sortie) d'éléments dans l'écran.
 */

type Callback = IntersectionObserverCallback;

class MockIntersectionObserver implements IntersectionObserver {
  static instances: MockIntersectionObserver[] = [];
  readonly root = null;
  readonly rootMargin: string;
  readonly thresholds: ReadonlyArray<number>;
  readonly scrollMargin = "0px";
  elements = new Set<Element>();

  constructor(
    public callback: Callback,
    options: IntersectionObserverInit = {},
  ) {
    this.rootMargin = options.rootMargin ?? "0px";
    const threshold = options.threshold ?? 0;
    this.thresholds = Array.isArray(threshold) ? threshold : [threshold];
    MockIntersectionObserver.instances.push(this);
  }

  observe(element: Element) {
    this.elements.add(element);
  }
  unobserve(element: Element) {
    this.elements.delete(element);
  }
  disconnect() {
    this.elements.clear();
  }
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

/**
 * Simule l'entrée (isIntersecting = true) ou la sortie des éléments
 * observés. Sans `target`, tous les éléments observés sont concernés.
 */
export function triggerIntersection(isIntersecting: boolean, target?: Element, ratio = isIntersecting ? 1 : 0) {
  for (const observer of [...MockIntersectionObserver.instances]) {
    const entries = [...observer.elements]
      .filter((element) => !target || element === target || target.contains(element) || element.contains(target))
      .map(
        (element) =>
          ({
            target: element,
            isIntersecting,
            intersectionRatio: ratio,
            boundingClientRect: element.getBoundingClientRect(),
            intersectionRect: element.getBoundingClientRect(),
            rootBounds: null,
            time: Date.now(),
          }) as IntersectionObserverEntry,
      );
    if (entries.length > 0) observer.callback(entries, observer);
  }
}

/**
 * Préférences simulées pour matchMedia. Les listes renvoyées par
 * matchMedia lisent ces valeurs en direct ; changer une préférence avec
 * `setReducedMotion` prévient les écouteurs (Motion en garde un).
 */
export const mediaPreferences = { reducedMotion: false, hover: true };
const mediaListeners = new Set<() => void>();

function queryMatches(query: string) {
  if (query.includes("prefers-reduced-motion")) {
    // Motion interroge « (prefers-reduced-motion) », le site « (… : reduce) ».
    return mediaPreferences.reducedMotion && !query.includes("no-preference");
  }
  if (query.includes("hover: hover")) return mediaPreferences.hover;
  if (query.includes("hover: none")) return !mediaPreferences.hover;
  return false;
}

/** Active / désactive « réduire les animations » et prévient les écouteurs. */
export function setReducedMotion(value: boolean) {
  mediaPreferences.reducedMotion = value;
  mediaListeners.forEach((listener) => listener());
}

export function installBrowserMocks() {
  MockIntersectionObserver.instances = [];
  Object.defineProperty(window, "IntersectionObserver", { writable: true, configurable: true, value: MockIntersectionObserver });
  Object.defineProperty(globalThis, "IntersectionObserver", { writable: true, configurable: true, value: MockIntersectionObserver });

  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: (query: string): MediaQueryList => {
      const list = {
        get matches() {
          return queryMatches(query);
        },
        media: query,
        onchange: null,
        addListener: (listener: () => void) => mediaListeners.add(() => listener.call(list)),
        removeListener: () => {},
        addEventListener: (_type: string, listener: () => void) => mediaListeners.add(() => listener.call(list)),
        removeEventListener: () => {},
        dispatchEvent: () => false,
      };
      return list as unknown as MediaQueryList;
    },
  });

  class MockResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Object.defineProperty(window, "ResizeObserver", { writable: true, configurable: true, value: MockResizeObserver });

  window.scrollTo = (() => {}) as typeof window.scrollTo;
}

export function resetBrowserMocks() {
  MockIntersectionObserver.instances = [];
  mediaPreferences.hover = true;
  if (mediaPreferences.reducedMotion) setReducedMotion(false);
}

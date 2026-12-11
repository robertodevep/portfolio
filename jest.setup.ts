/**
 * Rôle : préparation commune à tous les tests.
 *
 * - ajoute les matchers de @testing-library/jest-dom (toBeInTheDocument…) ;
 * - fournit au navigateur simulé (jsdom) les API qu'il n'implémente pas
 *   et dont le site a besoin : IntersectionObserver, matchMedia,
 *   ResizeObserver, scrollTo.
 *
 * Les tests peuvent déclencher une intersection avec
 * `triggerIntersection()` (voir src/test/browser-mocks.ts).
 */
import "@testing-library/jest-dom";
import { installBrowserMocks, resetBrowserMocks } from "./src/test/browser-mocks";

if (typeof window !== "undefined") {
  installBrowserMocks();
  afterEach(() => {
    resetBrowserMocks();
    localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.className = "";
  });
}

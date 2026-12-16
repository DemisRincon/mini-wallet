import "@testing-library/jest-dom/jest-globals";
import { afterEach } from "@jest/globals";
import { cleanup } from "@testing-library/react";

// Testing Library only auto-cleans when Jest injects globals; this project imports
// them explicitly (injectGlobals: false), so the DOM is unmounted here after each test.
afterEach(cleanup);

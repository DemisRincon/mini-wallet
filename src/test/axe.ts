import { expect } from "@jest/globals";
import { axe } from "jest-axe";

/** Runs axe-core on a rendered tree and fails with the list of violations, if any. */
export async function expectNoAxeViolations(container: Element): Promise<void> {
  const results = await axe(container);
  expect(results.violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
}

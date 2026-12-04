import { describe, it, expect } from "vitest";
import { TOPICS } from "./math";
const ev = (t: string) => t.replace("= ?", "").replace(/×/g, "*").replace(/−/g, "-").replace(/:/g, "/");
describe("problems", () => {
  for (const g of [1, 2, 3, 4] as const)
    for (const tp of TOPICS[g])
      it(`${tp.title} gives correct non-negative answers`, () => {
        for (let i = 0; i < 200; i++) {
          const p = tp.make();
          expect(p.answer).toBeGreaterThanOrEqual(0);
          if (!p.text.includes("?") || p.text.endsWith("= ?")) expect(Function(`return ${ev(p.text)}`)()).toBe(p.answer);
        }
      });
  it("grade 1 up to 10 stays within 10", () => {
    for (let i = 0; i < 300; i++) expect(TOPICS[1][0]!.make().answer).toBeLessThanOrEqual(10);
  });
});

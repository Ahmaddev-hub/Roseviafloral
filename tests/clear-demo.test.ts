import { readFileSync } from "fs";
import { describe, expect, it } from "vitest";

// clear-demo.ts only deletes rows that still match the sample data exactly,
// so every text it looks for must appear in seed.ts. If the seed changes, this fails.
const seed = readFileSync("prisma/seed.ts", "utf8");
const clear = readFileSync("prisma/clear-demo.ts", "utf8");

function texts(name: string) {
  const start = clear.indexOf(`const ${name} = [`);
  expect(start, `${name} list in clear-demo.ts`).toBeGreaterThan(-1);
  const block = clear.slice(start, clear.indexOf("];", start));
  return [...block.matchAll(/"([^"\n]*)"/g)].map((m) => m[1]).filter(Boolean);
}

describe("clear-demo matches the sample data", () => {
  for (const name of ["REVIEWS", "REVIEWERS", "EXPENSES", "MESSAGES", "COUPONS", "ACCOUNTS"]) {
    it(`every ${name.toLowerCase()} text is in seed.ts`, () => {
      const list = texts(name);
      expect(list.length).toBeGreaterThan(0);
      for (const t of list) {
        expect(seed, `"${t}" from ${name}`).toContain(`"${t}"`);
      }
    });
  }

  it("uses the sample customers' phone number", () => {
    expect(seed).toContain('phone: "+92 300 1234567"');
    expect(clear).toContain('const PHONE = "+92 300 1234567"');
  });
});

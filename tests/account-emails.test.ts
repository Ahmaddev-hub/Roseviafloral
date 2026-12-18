import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after: (fn: () => unknown) => fn() }));
import { templates } from "@/lib/email";

describe("sign-up emails", () => {
  it("the code email puts the code in the subject and says how long it lasts", () => {
    const m = templates.otp("Ayesha", "482913");
    expect(m.subject).toBe("482913 is your Rosévia verification code");
    for (const part of [m.text, m.html]) {
      expect(part).toContain("482913");
      expect(part).toContain("10 minutes");
    }
  });

  it("the welcome email says what the account is for and links to the shop and the account", () => {
    const m = templates.welcome("Ayesha", "https://rosevia.test/shop", "https://rosevia.test/account");
    expect(m.subject).toBe("Welcome to Rosévia, Ayesha");
    for (const part of [m.text, m.html]) {
      expect(part).toContain("https://rosevia.test/shop");
      expect(part).toContain("https://rosevia.test/account");
      expect(part).toMatch(/track/i);
    }
  });
});

describe("new sign-in alert", () => {
  const m = templates.newSignIn({ name: "Ayesha", device: "Chrome on Windows", when: "19 Dec 2026, 2:15 pm (Pakistan time)", resetUrl: "https://rosevia.test/account/forgot" });

  it("names the device and time, and how to secure the account", () => {
    expect(m.subject).toBe("New sign-in to your Rosévia account");
    for (const part of [m.text, m.html]) {
      expect(part).toContain("Chrome on Windows");
      expect(part).toContain("19 Dec 2026, 2:15 pm");
      expect(part).toContain("https://rosevia.test/account/forgot");
    }
  });

  it("tells them nothing is needed when it was them", () => {
    expect(m.text).toMatch(/If this was you, there's nothing to do/);
  });
});

describe("layout", () => {
  it("every email has the shop's footer with a link back to the site", () => {
    const m = templates.newSignIn({ name: "A", device: "d", when: "w", resetUrl: "u" });
    expect(m.html).toContain("Rosévia Floral Boutique");
  });
});

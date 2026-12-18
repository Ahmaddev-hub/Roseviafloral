import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after: (fn: () => unknown) => fn() }));
import { templates } from "@/lib/email";
import { CANCEL_REASONS, cancelNextStep, cancelReasonText, CANCEL_REASON_MAX } from "@/lib/cancel-reasons";
import { fillOrderMessage } from "@/lib/order-message";

const base = {
  name: "Ayesha", number: 1042, trackUrl: "https://rosevia.test/track?o=1042&k=x", shopUrl: "https://rosevia.test/shop",
  items: ["Red Rose Bouquet (Deluxe) × 1"], total: "Rs. 5,490", contact: { email: "hello@rosevia.test", phone: "+92 300 0000000" },
};

describe("cancellation reason", () => {
  it("joins the chosen reason and the note", () => {
    expect(cancelReasonText("You asked us to cancel it", "  Hope to see you soon ")).toBe("You asked us to cancel it. Hope to see you soon");
    expect(cancelReasonText("", "Roses weren't fresh enough today")).toBe("Roses weren't fresh enough today");
    expect(cancelReasonText("", "   ")).toBe("");
    expect(cancelReasonText("x", "y".repeat(500)).length).toBe(CANCEL_REASON_MAX);
  });
});

describe("cancellation next step", () => {
  it("every ready-made reason has its own next step for the customer", () => {
    const steps = CANCEL_REASONS.map((r) => cancelNextStep(r));
    for (const s of steps) expect(s.length).toBeGreaterThan(20);
    expect(new Set(steps).size).toBe(CANCEL_REASONS.length);
  });

  it("matches a reason that has a note added to it", () => {
    expect(cancelNextStep(cancelReasonText(CANCEL_REASONS[0], "The peonies are out of season"))).toBe(cancelNextStep(CANCEL_REASONS[0]));
  });

  it("a reason typed by hand gets the general offer to help", () => {
    expect(cancelNextStep("Roses weren't fresh enough today")).toContain("reply");
  });
});

describe("order status emails", () => {
  it("a cancellation says what happens next for that reason", () => {
    const m = templates.orderStatus({ ...base, status: "CANCELLED", reason: CANCEL_REASONS[0] });
    expect(m.text).toContain(cancelNextStep(CANCEL_REASONS[0]));
  });

  it("a cancellation the customer asked for confirms it instead of apologising", () => {
    const m = templates.orderStatus({ ...base, status: "CANCELLED", reason: "You asked us to cancel it" });
    expect(m.text).not.toContain("sorry");
    expect(m.text).toContain("as you asked");
  });

  it("a cancellation tells the customer why, about money, and how to reach us", () => {
    const m = templates.orderStatus({ ...base, status: "CANCELLED", reason: "We can't deliver to that address yet" });
    expect(m.subject).toBe("Order RV-1042 has been cancelled");
    expect(m.text).toContain("Reason: We can't deliver to that address yet");
    expect(m.html).toContain("We can&#39;t deliver to that address yet");
    for (const part of [m.text, m.html]) {
      expect(part).toContain("haven");
      expect(part).toContain("+92 300 0000000");
    }
    expect(m.html).toContain("Shop again");
    expect(m.replyTo).toBe("hello@rosevia.test");
  });

  it("a paid order that is cancelled mentions the refund instead", () => {
    const m = templates.orderStatus({ ...base, status: "CANCELLED", reason: "You asked us to cancel it", wasPaid: "Rs. 5,490" });
    expect(m.text).toContain("You had already paid Rs. 5,490");
    expect(m.text).not.toContain("haven't been charged");
  });

  it("the reason can't inject markup", () => {
    const m = templates.orderStatus({ ...base, status: "CANCELLED", reason: '<img src=x onerror="alert(1)">' });
    expect(m.html).not.toContain("<img src=x");
  });

  it("each status has its own message", () => {
    expect(templates.orderStatus({ ...base, status: "CONFIRMED" }).subject).toBe("Order RV-1042 is confirmed");
    expect(templates.orderStatus({ ...base, status: "CONFIRMED", reopened: true }).subject).toContain("back on");
    expect(templates.orderStatus({ ...base, status: "SHIPPED", tracking: "TCS123", courier: "TCS" }).text).toContain("TCS123");
    const delivered = templates.orderStatus({ ...base, status: "DELIVERED", paid: "Rs. 5,490" });
    expect(delivered.text).toContain("receipt");
    expect(delivered.text).toContain("change it every two days");
    expect(templates.orderStatus({ ...base, status: "PENDING", reopened: true }).subject).toBe("Order RV-1042 has been reopened");
  });
});

describe("WhatsApp cancel message", () => {
  it("fills in the reason", () => {
    const order = { number: 1042, name: "Ayesha Khan", phone: "03001234567", address: "House 5", city: "Lahore", total: 5490, courierName: "", trackingNumber: "", cancelReason: "You asked us to cancel it", items: [] };
    expect(fillOrderMessage("Order {orderNumber} cancelled. Reason: {reason}.", order, { storeName: "Rosévia", currency: "Rs.", trackingLink: "" }))
      .toBe("Order RV-1042 cancelled. Reason: You asked us to cancel it.");
  });
});

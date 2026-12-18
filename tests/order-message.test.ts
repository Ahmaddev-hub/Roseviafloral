import { describe, expect, it } from "vitest";
import { fillOrderMessage, whatsappLink } from "@/lib/order-message";
import { homeText } from "@/lib/home-text";

const order = {
  number: 1042, name: "Ayesha  Khan", phone: "0300 1234567", address: "12 Main Blvd, Gulberg", city: "Lahore", total: 4500,
  courierName: "", trackingNumber: "", items: [{ name: "Lawn 3-piece", quantity: 1, color: "Mint", size: "" }, { name: "Cotton 2-piece", quantity: 2 }],
};
const ctx = { storeName: "Rosévia", currency: "Rs.", trackingLink: "https://x.test/track?o=1042&k=abc" };

describe("order WhatsApp messages", () => {
  it("fills in the confirm message", () => {
    const m = fillOrderMessage(homeText().waConfirm, order, ctx);
    expect(m).toContain("Hi Ayesha,");
    expect(m).toContain("RV-1042");
    expect(m).toContain("Lawn 3-piece (Mint), Cotton 2-piece x2");
    expect(m).toContain("Rs. 4,500");
    expect(m).toContain("12 Main Blvd, Gulberg, Lahore");
    expect(m).not.toMatch(/\{[a-zA-Z]+\}/);
  });
  it("names a stand-in courier and leaves unknown words alone", () => {
    expect(fillOrderMessage("{courier} {trackingLink} {oops}", order, ctx)).toBe("our courier https://x.test/track?o=1042&k=abc {oops}");
  });
  it("opens WhatsApp on a Pakistani number and refuses junk", () => {
    expect(whatsappLink("0300-1234567", "Hi & bye")).toBe("https://wa.me/923001234567?text=Hi%20%26%20bye");
    expect(whatsappLink("12", "Hi")).toBeNull();
  });
  it("apologises for a cancellation and says what to do next, on WhatsApp", () => {
    const m = fillOrderMessage(homeText().waCancelled, { ...order, cancelReason: "We can't deliver on the date or time you chose" }, ctx);
    expect(m).toBe("Hi Ayesha, we're sorry, your Rosévia order RV-1042 has been cancelled. Reason: We can't deliver on the date or time you chose. That slot was already full. Reply with another date or time that suits you, and we'll set your order up again.");
  });

  it("confirms a cancellation the customer asked for, and never says 'this email' on WhatsApp", () => {
    const asked = fillOrderMessage(homeText().waCancelled, { ...order, cancelReason: "You asked us to cancel it" }, ctx);
    expect(asked).toContain("Hi Ayesha, as you asked, your Rosévia order RV-1042 has been cancelled.");
    expect(asked).not.toContain("sorry");
    const flowers = fillOrderMessage(homeText().waCancelled, { ...order, cancelReason: "Some of the flowers you chose aren't available right now" }, ctx);
    expect(flowers).toContain("Reply here and we'll suggest a few ideas.");
    const other = fillOrderMessage(homeText().waCancelled, { ...order, cancelReason: "The roses weren't good enough today" }, ctx);
    expect(other).toContain("just reply here and we'll help.");
    expect(other).not.toContain("email");
  });
});

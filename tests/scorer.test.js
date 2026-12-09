import { describe, expect, it } from "vitest";
import { extractCompany, stripSystemNote } from "@/lib/rtbot/scorer";

const user = (content) => ({ role: "user", content });

describe("stripSystemNote", () => {
  it("keeps the visitor text when the note contains [Name] placeholders", () => {
    const stored =
      '[System note: Once name is confirmed, say "Hi [Name], let\'s get into it." then proceed on the locked flow.]\n\nJust getting in touch';
    expect(stripSystemNote(stored)).toBe("Just getting in touch");
  });
});

describe("extractCompany", () => {
  it.each([
    ["Our company is called Acme Labs.", "Acme Labs"],
    ["company name: Northwind", "Northwind"],
    ["I work at Austability", "Austability"],
    ["We are FlexxPay and we need help", "FlexxPay"],
  ])("finds the company in %j", (text, company) => {
    expect(extractCompany([user(text)])).toBe(company);
  });

  it("ignores ordinary sentences that start with 'we are'", () => {
    expect(
      extractCompany([user("we are the same brand at the same time and have consistent output")])
    ).toBeNull();
  });
});

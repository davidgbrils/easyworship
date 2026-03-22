import { describe, expect, it } from "vitest";
import { splitLyricsToSlides } from "./splitLyrics";

describe("splitLyricsToSlides", () => {
  it("memecah lirik berdasarkan ENTER", () => {
    const input = "Ku masuk hadiratMu\nDengan penuh syukur";
    expect(splitLyricsToSlides(input)).toEqual(["Ku masuk hadiratMu", "Dengan penuh syukur"]);
  });

  it("mengabaikan baris kosong", () => {
    const input = "Verse 1\n\nHaleluya";
    expect(splitLyricsToSlides(input)).toEqual(["Verse 1", "Haleluya"]);
  });
});

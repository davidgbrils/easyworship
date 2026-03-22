export function splitLyricsToSlides(input: string): string[] {
  return input
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
}

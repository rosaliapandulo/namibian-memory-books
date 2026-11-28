/** Readable random codes (no 0/O/1/I). Uses the browser's secure random source: codes may be redeemable credit. */
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const secureRandom = () => (crypto.getRandomValues(new Uint32Array(1))[0] ?? 0) / 2 ** 32;

export function randomCode(length: number, random: () => number = secureRandom): string {
  return Array.from({ length }, () => CODE_CHARS[Math.floor(random() * CODE_CHARS.length)]).join("");
}

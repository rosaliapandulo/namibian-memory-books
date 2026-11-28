declare module "hyphenopoly" {
  interface HyphenopolyConfig {
    hyphen?: string;
    minWordLength?: number;
    leftmin?: number;
    rightmin?: number;
    require: string[];
    loader?: (file: string, patternDir: URL) => Promise<ArrayBuffer | Uint8Array>;
  }
  const hyphenopoly: { config(config: HyphenopolyConfig): Map<string, Promise<(text: string) => string>> };
  export default hyphenopoly;
}
declare module "hyphenopoly/patterns/*.wasm?url" {
  const url: string;
  export default url;
}

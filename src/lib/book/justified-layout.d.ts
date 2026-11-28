declare module "justified-layout" {
  export type JustifiedBox = { aspectRatio: number; top: number; left: number; width: number; height: number };
  export type JustifiedResult = { containerHeight: number; widowCount: number; boxes: JustifiedBox[] };
  export type JustifiedConfig = {
    containerWidth?: number;
    containerPadding?: number | { top?: number; right?: number; bottom?: number; left?: number };
    boxSpacing?: number | { horizontal?: number; vertical?: number };
    targetRowHeight?: number;
    targetRowHeightTolerance?: number;
    maxNumRows?: number;
    forceAspectRatio?: number | false;
    showWidows?: boolean;
    widowLayoutStyle?: "left" | "justify" | "center";
  };
  export default function justifiedLayout(input: number[] | { width: number; height: number }[], config?: JustifiedConfig): JustifiedResult;
}

import { afterEach, describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { unsavedGuard, useUnsavedGuard } from "./unsaved-guard";

function Probe({ dirty }: { dirty: boolean }) {
  useUnsavedGuard("prices", dirty);
  return null;
}

describe("unsaved guard", () => {
  afterEach(() => unsavedGuard.reset());
  it("registers dirty state and blocks unload only while dirty", () => {
    const { rerender, unmount } = render(<Probe dirty={false} />);
    expect(unsavedGuard.any()).toBe(false);
    rerender(<Probe dirty />);
    expect(unsavedGuard.has("prices")).toBe(true);
    const ev = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
    rerender(<Probe dirty={false} />);
    const ev2 = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(ev2);
    expect(ev2.defaultPrevented).toBe(false);
    rerender(<Probe dirty />);
    unmount();
    expect(unsavedGuard.any()).toBe(false);
  });
});

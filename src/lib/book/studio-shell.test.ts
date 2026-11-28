import { afterEach, describe, expect, it } from "vitest";
import { hideSiteChrome, shellFromSearch } from "./studio-shell";

const build = () => {
  document.body.innerHTML = `<div id="root"><a id="skip" href="#main">Skip</a><header id="hd"><div>Promo</div><nav><a id="navlink" href="/shop">Shop</a></nav></header><main id="main"><div id="studio"><button id="inside">Tool</button></div></main><footer id="ft"><a href="/faq">FAQ</a></footer></div>`;
  return { main: document.getElementById("main")!, root: document.documentElement };
};
afterEach(() => { document.body.innerHTML = ""; document.documentElement.style.overflow = ""; });

describe("shellFromSearch", () => {
  it("is the new studio unless the classic shell is asked for", () => {
    expect(shellFromSearch(undefined)).toBe("studio");
    expect(shellFromSearch("classic")).toBe("classic");
    expect(shellFromSearch("other")).toBe("studio");
  });
});

describe("hideSiteChrome", () => {
  it("hides and inerts every sibling of main, and leaves main alone", () => {
    const { main, root } = build();
    hideSiteChrome(main, root);
    for (const id of ["skip", "hd", "ft"]) {
      const el = document.getElementById(id)!;
      expect(el.hasAttribute("inert")).toBe(true);
      expect(el.hidden).toBe(true);
      expect(el.getAttribute("aria-hidden")).toBe("true");
    }
    expect(main.hasAttribute("inert")).toBe(false);
    expect(main.hidden).toBe(false);
    expect(document.getElementById("inside")!.closest("[inert]")).toBeNull();
    expect(document.getElementById("navlink")!.closest("[inert]")).not.toBeNull();
  });
  it("locks page scroll and gives everything back exactly", () => {
    const { main, root } = build();
    document.getElementById("ft")!.setAttribute("aria-hidden", "false");
    const restore = hideSiteChrome(main, root);
    expect(root.style.overflow).toBe("hidden");
    restore();
    expect(root.style.overflow).toBe("");
    for (const id of ["skip", "hd", "ft"]) {
      const el = document.getElementById(id)!;
      expect(el.hasAttribute("inert")).toBe(false);
      expect(el.hidden).toBe(false);
    }
    expect(document.getElementById("hd")!.hasAttribute("aria-hidden")).toBe(false);
    expect(document.getElementById("ft")!.getAttribute("aria-hidden")).toBe("false");
  });
  it("does not unhide something that was hidden before", () => {
    const { main, root } = build();
    document.getElementById("skip")!.hidden = true;
    hideSiteChrome(main, root)();
    expect(document.getElementById("skip")!.hidden).toBe(true);
  });
  it("is safe with no main element", () => {
    expect(() => hideSiteChrome(null, document.documentElement)()).not.toThrow();
  });
});

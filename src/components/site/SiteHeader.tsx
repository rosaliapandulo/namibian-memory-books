import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BookOpen,
  LogOut,
  Menu,
  Package,
  Shield,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { DisplayMenu } from "./DisplayMenu";
import { Logo } from "./Logo";
import { PromoBar } from "./ShopBits";
import { PAGE_WIDTH } from "./layout";
import { useAuth, useIsAdmin, useSignOut } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { useHomeSections } from "@/lib/site/home-sections";

export const NAV_LINKS = [
  { to: "/shop", label: "Shop" },
  { to: "/occasions", label: "Occasions" },
  { to: "/pricing", label: "Pricing" },
  { to: "/how-it-works", label: "How it works" },
  { to: "/faq", label: "FAQ" },
] as const;

const DEMO_NAV_LINKS = [
  { to: "/shop", label: "Books" },
  { to: "/themes", label: "Templates" },
  { to: "/occasions", label: "Occasions" },
  { to: "/how-it-works", label: "How it works" },
] as const;

const DEMO =
  import.meta.env.MODE === "demo" && import.meta.env["VITE_GOODNESS_DESIGN_REVIEW"] === "1";

const NAV_LINK =
  "inline-flex h-11 items-center text-[15px] text-foreground decoration-primary decoration-1 underline-offset-[6px] transition-colors hover:text-primary-deep";

export function SiteHeader() {
  const { user, ready } = useAuth();
  const { isAdmin } = useIsAdmin();
  const cart = useCart();
  const signOut = useSignOut();
  const [open, setOpen] = useState(false);
  const showOccasions = useHomeSections().occasions;
  // The admin "Browse by occasion" switch (Admin > Home page) also controls this menu link.
  const links = (DEMO ? DEMO_NAV_LINKS : NAV_LINKS).filter(
    (n) => n.to !== "/occasions" || showOccasions,
  );
  const count = cart.data?.reduce((n, i) => n + i.quantity, 0) ?? 0;

  return (
    <header className="site-header sticky top-0 z-40 border-b border-border bg-background">
      <PromoBar />
      <div
        data-header-bar
        className={`${PAGE_WIDTH} flex h-[72px] items-center justify-between gap-3 sm:gap-6 ${DEMO ? "max-sm:gap-1 max-sm:px-3" : ""}`}
      >
        <Logo markClassName={DEMO ? "h-10 sm:h-[52px]" : "h-[52px]"} />

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {links.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={NAV_LINK}
              activeProps={{ className: "underline" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          {DEMO ? (
            <Link
              to="/shop"
              hash="book-formats"
              className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-md bg-foreground px-3 text-xs font-semibold text-background hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-4 sm:text-sm"
            >
              Make a book <ArrowUpRight className="hidden size-4 sm:block" aria-hidden="true" />
            </Link>
          ) : (
            <Button asChild variant="outline" className="hidden text-[15px] lg:inline-flex">
              <Link to="/shop" hash="book-formats">
                Create a book
              </Link>
            </Button>
          )}
          <DisplayMenu />
          {!DEMO && (
            <Link
              to="/cart"
              aria-label={count > 0 ? `Cart, ${count} items` : "Cart"}
              className="relative inline-flex h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-md px-2 text-[15px] hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              <span className="hidden lg:inline" aria-hidden="true">
                Cart
              </span>
              {count > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-medium tabular-nums text-primary-foreground">
                  {count}
                </span>
              )}
            </Link>
          )}
          {!DEMO && ready && !user && (
            <Button asChild variant="ghost" className="hidden text-[15px] lg:inline-flex">
              <Link to="/auth" search={{}}>
                Sign in
              </Link>
            </Button>
          )}
          {!DEMO && user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Account menu"
                  className="hidden lg:inline-flex"
                >
                  <User />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="truncate text-xs font-normal text-muted-foreground">
                  {user.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/books">
                    <BookOpen /> My books
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/orders">
                    <Package /> My orders
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin" search={{}}>
                      <Shield /> Admin dashboard
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut}>
                  <LogOut /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="-mr-2 h-[44px] w-[44px] [@media(pointer:coarse)]:h-[44px] [@media(pointer:coarse)]:w-[44px] lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="!size-6" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              aria-describedby={undefined}
              onClick={(event) => {
                if (event.target instanceof Element && event.target.closest("a[href]"))
                  setOpen(false);
              }}
              className="w-full max-w-none overflow-y-auto bg-background p-0 sm:max-w-none [&>button[class*='absolute']]:hidden"
            >
              <SheetHeader className="flex-row items-center justify-between border-b border-border px-5 py-3">
                <SheetTitle className="sr-only">Site menu</SheetTitle>
                <Logo />
                <SheetClose asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="-mr-2 h-11 w-11"
                    aria-label="Close menu"
                  >
                    <X className="!size-6" />
                  </Button>
                </SheetClose>
              </SheetHeader>
              <nav aria-label="Menu" className="px-5 py-6">
                <ul className="divide-y divide-border border-y border-border">
                  {links.map((n) => (
                    <li key={n.to}>
                      <Link
                        to={n.to}
                        className="flex min-h-14 items-center font-display text-[28px] leading-none"
                      >
                        {n.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Button asChild variant="outline" size="lg" className="mt-8 w-full">
                  <Link to="/shop" hash="book-formats">
                    Create a book
                  </Link>
                </Button>
                {!DEMO && (
                  <ul className="mt-6 space-y-1 text-base">
                    {user ? (
                      <>
                        <li>
                          <Link to="/books" className="flex min-h-11 items-center">
                            My books
                          </Link>
                        </li>
                        <li>
                          <Link to="/orders" className="flex min-h-11 items-center">
                            My orders
                          </Link>
                        </li>
                        {isAdmin && (
                          <li>
                            <Link to="/admin" search={{}} className="flex min-h-11 items-center">
                              Admin dashboard
                            </Link>
                          </li>
                        )}
                        <li>
                          <button
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              signOut();
                            }}
                            className="flex min-h-11 w-full items-center text-left"
                          >
                            Sign out
                          </button>
                        </li>
                      </>
                    ) : (
                      ready && (
                        <li>
                          <Link to="/auth" search={{}} className="flex min-h-11 items-center">
                            Sign in
                          </Link>
                        </li>
                      )
                    )}
                  </ul>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

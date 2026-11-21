import { Link } from "@tanstack/react-router";
import { BookOpen, LogOut, Menu, Package, Shield, ShoppingBag, User } from "lucide-react";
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
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { PromoBar } from "./ShopBits";
import { useAuth, useIsAdmin, useSignOut } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { OCCASIONS } from "@/lib/occasions";

const NAV = [
  { to: "/shop", label: "Shop" },
  { to: "/occasions", label: "Occasions" },
  { to: "/pricing", label: "Sizes & pricing" },
  { to: "/how-it-works", label: "How it works" },
] as const;

export function SiteHeader() {
  const { user, ready } = useAuth();
  const { isAdmin } = useIsAdmin();
  const cart = useCart();
  const signOut = useSignOut();
  const [open, setOpen] = useState(false);
  const count = cart.data?.reduce((n, i) => n + i.quantity, 0) ?? 0;

  return (
    <header className="site-header sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <PromoBar />
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="-ml-2 md:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[86vw] max-w-sm bg-background">
              <SheetHeader>
                <SheetTitle asChild>
                  <div>
                    <Logo />
                  </div>
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-6 flex flex-col gap-1 px-4" onClick={() => setOpen(false)}>
                {NAV.map((n) => (
                  <Link key={n.to} to={n.to} className="rounded-md px-2 py-3 text-lg font-display hover:bg-secondary">
                    {n.label}
                  </Link>
                ))}
                <div className="eyebrow mt-6 px-2 text-muted-foreground">Occasions</div>
                {OCCASIONS.map((o) => (
                  <Link
                    key={o.id}
                    to="/occasions/$slug"
                    params={{ slug: o.id }}
                    className="rounded-md px-2 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    {o.name}
                  </Link>
                ))}
                <Button asChild variant="hero" className="mt-6">
                  <Link to="/occasions">Start your book</Link>
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
          <Logo />
        </div>

        <nav className="hidden items-center gap-7 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "text-foreground" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Button asChild variant="default" size="sm" className="hidden bg-[#2f7d4f] text-white hover:bg-[#276a43] sm:inline-flex">
            <Link to="/themes" search={{}}>Create a book</Link>
          </Button>
          {user && (
            <Button asChild variant="ghost" size="icon" aria-label={`Cart, ${count} items`} className="relative">
              <Link to="/cart">
                <ShoppingBag />
                {count > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                    {count}
                  </span>
                )}
              </Link>
            </Button>
          )}
          {ready && !user && (
            <Button asChild variant="ghost" size="sm">
              <Link to="/auth" search={{}}>Sign in</Link>
            </Button>
          )}
          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Account menu">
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
        </div>
      </div>
    </header>
  );
}

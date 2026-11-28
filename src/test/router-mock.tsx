import type { ReactNode } from "react";

/** Minimal stand-in for TanStack Router in component tests: Link becomes a plain anchor with params filled in. */
export function MockLink({
  to,
  params,
  children,
  ...rest
}: {
  to: string;
  params?: Record<string, string>;
  children?: ReactNode;
  [key: string]: unknown;
}) {
  const href = Object.entries(params ?? {}).reduce((acc, [k, v]) => acc.replace("$" + k, v), to);
  const { activeProps: _a, search: _s, ...anchor } = rest;
  return (
    <a href={href} {...(anchor as object)}>
      {children}
    </a>
  );
}

export const routerMock = {
  Link: MockLink,
  createFileRoute: () => (options: unknown) => ({ options }),
  useRouterState: () => "/",
};

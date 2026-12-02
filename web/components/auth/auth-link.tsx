"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";

import { route } from "@/lib/route.ts";

import { nextPath } from "./next-path.ts";

/** A link to sign in or sign up that brings the learner back here afterwards: a plain click adds `?next=<this page>`
 * (or keeps the one already there, between the two auth pages). A modified click, such as opening a new tab, just
 * opens the page. */
export function AuthLink({
  to,
  className,
  children,
}: {
  to: "/sign-in" | "/sign-up";
  className?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const onAuthPage = /^\/sign-(in|up)$/u.test(window.location.pathname);
    const back = onAuthPage ? nextPath() : `${window.location.pathname}${window.location.search}`;
    router.push(back === undefined ? to : route(`${to}?next=${encodeURIComponent(back)}`));
  }
  return (
    <Link href={to} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}

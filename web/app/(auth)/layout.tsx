import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: true } };

/** Sign-in and sign-up: the dark aside and the form column side by side. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return <div className="flex min-h-screen flex-wrap">{children}</div>;
}

"use client";

import { authClient } from "@/auth/client.ts";
import { Button } from "@/components/ui/button.tsx";

import { nextPath } from "./next-path.ts";

export function GoogleButton({ label }: { label: string }) {
  return (
    <Button
      variant="secondary"
      className="min-h-control-lg"
      onClick={() => {
        void authClient.signIn.social({ provider: "google", callbackURL: nextPath() ?? "/courses" });
      }}
    >
      {label}
    </Button>
  );
}

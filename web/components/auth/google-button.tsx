"use client";

import { authClient } from "@/auth/client.ts";
import { Button } from "@/components/ui/button.tsx";

export function GoogleButton({ label }: { label: string }) {
  return (
    <Button
      variant="secondary"
      className="min-h-control-lg"
      onClick={() => {
        void authClient.signIn.social({ provider: "google", callbackURL: "/courses" });
      }}
    >
      {label}
    </Button>
  );
}

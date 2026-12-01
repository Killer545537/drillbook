import { createAuthClient } from "better-auth/react";

// Same origin as the site, so no baseURL.
export const authClient = createAuthClient();

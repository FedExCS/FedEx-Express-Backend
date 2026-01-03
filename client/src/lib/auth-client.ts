import { createClient } from '@neondatabase/neon-js';

const projectId = import.meta.env.VITE_NEON_PROJECT_ID || '';

const client = createClient({
  auth: {
    url: `https://${projectId}.neon.tech`,
  },
  dataApi: {
    url: `https://${projectId}.neon.tech`,
  },
});

// Based on @neondatabase/neon-js exports, use createClient().auth
export const authClient = client.auth;

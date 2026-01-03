import { NeonAuth } from '@neondatabase/neon-js/auth';

export const authClient = new NeonAuth({
  project_id: import.meta.env.VITE_NEON_PROJECT_ID || '',
});

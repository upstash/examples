---
title: Svelte Example
products: ['redis']
stack: ['Sveltekit']
platforms: ['Vercel']
languages: ['ts']
use_cases: ['State Store', 'Session Management']
author: 'geoffrich'
---

<br />
<div align="center">

  <h3 align="center">Session management with SvelteKit and Redis</h3>

  <p align="center">
    Sign up, sign in and sign out with SvelteKit. Sessions are stored in Upstash Redis, users in PlanetScale.
  </p>
</div>

The [`lucia`](https://lucia-auth.com) package is deprecated. Its maintainer recommends keeping the session code in your own project, and publishes [a single file](https://github.com/lucia-auth/lucia/blob/main/code/auth_session.ts) to start from. This example follows it:

- `src/lib/server/auth/session.ts` creates, validates and deletes sessions. A session is a Redis key with a TTL. Only a hash of its secret is stored.
- `src/lib/server/auth/password.ts` hashes passwords with scrypt.
- `src/hooks.server.ts` validates the session cookie on each request, and protects the `/app` routes.

### Developing

Requires Node.js 22.17 or newer.

1. Create a Redis database in the [Upstash Console](https://console.upstash.com), and a MySQL database on [PlanetScale](https://planetscale.com).
2. Copy `.env.example` to `.env`, and fill in the credentials of both.
3. Install the dependencies, create the `users` table and start the development server:

```bash
npm install
npm run db:push
npm run dev
```

### Deploying

`npm run build` creates a production build, and `npm run preview` serves it locally. The example uses [`adapter-auto`](https://svelte.dev/docs/kit/adapter-auto), which picks the right adapter on Vercel, Netlify and Cloudflare. Set the same environment variables on the platform.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)

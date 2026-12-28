# Examples API

A small [Next.js](https://nextjs.org) app that reads the front matter of every `examples/*/README.md` and serves it as JSON. [upstash.com/examples](https://upstash.com/examples) is built from this response.

The JSON is rendered at build time. If the front matter of an example is missing or invalid, the build fails and names the file.

## Development

```bash
pnpm install
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000).

Run `pnpm build` to validate all examples the way the deployment does.

## Front matter

[`lib/examples.ts`](./lib/examples.ts) holds the allowed fields and values. If your example uses a stack, use case or platform that isn't listed, add it there.

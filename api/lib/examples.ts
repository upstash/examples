import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";

const EXAMPLES_DIR = path.join(process.cwd(), "../examples");
const GITHUB_URL = "https://github.com/upstash/examples/blob/main/examples";

/** An enum whose error names the rejected value. */
const oneOf = <const T extends string[]>(...values: T) =>
  z.enum(values, {
    error: (issue) => `${JSON.stringify(issue.input)} is not one of ${values.join(", ")}`,
  });

/**
 * The front matter allowed at the top of `examples/<name>/README.md`.
 *
 * `stack`, `use_cases` and `platforms` become filters on https://upstash.com/examples, so reuse an existing
 * value if there is one. Otherwise add yours here.
 */
const frontMatter = z.strictObject({
  title: z.string().min(1),
  // https://upstash.com/examples accepts only these. Any other value breaks the page for every example.
  products: z.array(oneOf("redis", "qstash")).min(1),
  stack: z.array(
    oneOf(
      "Auth.js",
      "Axum",
      "Elixir",
      "Express",
      "FastAPI",
      "Flask",
      "Go",
      "Hono",
      "Next.js",
      "Node.js",
      "Nuxt",
      "Phoenix",
      "React",
      "React Native",
      "Redisson",
      "Remix",
      "Rust",
      "Serverless",
      "Sidekiq",
      "SvelteKit",
      "TypeScript",
      "Vercel AI SDK",
      "Vite",
      "Vue.js",
      "WebSocket",
    ),
  ),
  use_cases: z.array(
    oneOf(
      "AI",
      "Analytics",
      "Authentication",
      "Autocomplete",
      "Background Jobs",
      "Caching",
      "Data Storage",
      "Data Streaming",
      "GraphQL",
      "Leaderboard",
      "Logging",
      "OpenAI",
      "Queue",
      "Ratelimit",
      "Session Management",
      "State Store",
      "Task Scheduling",
      "Web3",
      "Workflow",
    ),
  ),
  languages: z.array(oneOf("ts", "js", "rs", "go", "py", "java", "rb", "elixir")).min(1),
  platforms: z
    .array(
      oneOf(
        "AWS",
        "Cloudflare",
        "Deno Deploy",
        "Fastly",
        "fly.io",
        "GCP",
        "Koyeb",
        "Netlify",
        "Railway",
        "Render",
        "Supabase",
        "Vercel",
      ),
    )
    .optional(),
  author: z.string().min(1),
  blog_url: z.url().optional(),
  preview_url: z.url().optional(),
  deploy_to_vercel_url: z.url().optional(),
});

/** The response shape https://upstash.com/examples expects. */
export type Example = {
  id: string;
  title: string;
  products: string[];
  stack: string[];
  useCases: string[];
  languages: string[];
  body: string;
  githubUrl: string;
  author: string;
  previewUrl?: string;
  blogUrl?: string;
  platforms?: string[];
};

/** Reads every example README. Throws one error that lists all problems with the file each one is in. */
export function loadExamples(): Example[] {
  const examples: Example[] = [];
  const problems: string[] = [];
  const idBySlug = new Map<string, string>();

  const directories = readdirSync(EXAMPLES_DIR, { withFileTypes: true }).filter((entry) => entry.isDirectory());
  for (const { name } of directories) {
    const readmes = findReadmes(name);
    if (!readmes.some((id) => path.posix.dirname(id) === name)) {
      problems.push(`examples/${name}: README.md is missing`);
    }

    for (const id of readmes) {
      const source = readFileSync(path.join(EXAMPLES_DIR, id), "utf8");
      // Only plain YAML: gray-matter would evaluate a block that starts with `---js`.
      if (!/^---\r?\n/.test(source)) {
        // A nested README, for example of a client directory, is listed only if it has front matter.
        if (path.posix.dirname(id) === name) {
          problems.push(`examples/${id}: front matter is missing, see .github/README_TEMPLATE.md`);
        }
        continue;
      }

      let file: { data: unknown; content: string };
      try {
        // The options object turns off gray-matter's cache, which would hide a repeated error.
        file = matter(source, {});
      } catch (error) {
        problems.push(`examples/${id}: invalid YAML: ${error instanceof Error ? error.message : error}`);
        continue;
      }

      const result = frontMatter.safeParse(file.data);
      if (!result.success) {
        for (const issue of result.error.issues) {
          problems.push(`examples/${id}: ${issue.path.join(".") || "front matter"}: ${issue.message}`);
        }
        continue;
      }
      const { data } = result;

      // The website derives the page URL from the title this way, so two examples must not share one.
      const slug = data.title
        .toLowerCase()
        .replace(/ \//g, "-")
        .replace(/[^\w-]/g, "");
      const existing = idBySlug.get(slug);
      if (!slug) {
        problems.push(`examples/${id}: title needs at least one letter or digit from a-z and 0-9`);
      } else if (existing) {
        problems.push(`examples/${id}: title is already used by examples/${existing}`);
      }
      idBySlug.set(slug, id);

      examples.push({
        id,
        title: data.title,
        products: data.products,
        stack: data.stack,
        useCases: data.use_cases,
        languages: data.languages,
        body: file.content,
        githubUrl: `${GITHUB_URL}/${id}`,
        author: data.author,
        // Optional fields that are undefined are left out of the JSON.
        previewUrl: data.preview_url,
        blogUrl: data.blog_url,
        platforms: data.platforms,
      });
    }
  }

  if (problems.length > 0) {
    throw new Error(`Invalid examples:\n${problems.map((problem) => `  - ${problem}`).join("\n")}`);
  }

  return examples.sort((a, b) => (a.id < b.id ? -1 : 1));
}

/** Returns the README paths in a directory and below, relative to the examples directory. */
function findReadmes(directory: string): string[] {
  return readdirSync(path.join(EXAMPLES_DIR, directory), { withFileTypes: true }).flatMap((entry) => {
    const id = `${directory}/${entry.name}`;
    if (entry.isDirectory()) {
      return entry.name === "node_modules" || entry.name.startsWith(".") ? [] : findReadmes(id);
    }
    return /^readme\.md$/i.test(entry.name) ? [id] : [];
  });
}

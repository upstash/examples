import { loadExamples } from "@/lib/examples";

// Rendered once at build time, so invalid front matter fails the build.
export const dynamic = "force-static";

export function GET() {
  return Response.json(loadExamples());
}

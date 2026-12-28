import { getServerSession } from "next-auth";
import { DoAuth } from "./components/do-auth";
import { authOptions } from "@/lib/auth";

export default async function Home() {
	const session = await getServerSession(authOptions);
	return (
		<main className="mx-auto max-w-2xl px-4 py-12">
			<h1 className="text-2xl font-semibold">NextAuth.js with Upstash Redis</h1>
			<p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
				<a className="underline" href="https://next-auth.js.org/">
					NextAuth.js
				</a>{" "}
				signs you in and stores users and sessions in{" "}
				<a className="underline" href="https://upstash.com/">
					Upstash Redis
				</a>
				.
			</p>

			<div className="mt-6 rounded-md border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
				<DoAuth session={session} />
			</div>
		</main>
	);
}

"use client";

import { Session } from "next-auth";
import { signIn, signOut } from "next-auth/react";
import Image from "next/image";
import { useState } from "react";

export function DoAuth({ session }: { session: Session | null }) {
	const [loading, setLoading] = useState(false);

	if (!session) {
		return (
			<button
				className="rounded-md bg-[#00C98D] px-4 py-2 text-sm font-medium text-neutral-950 hover:bg-[#00b57f] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00C98D]"
				onClick={() => {
					signIn("github");
					setLoading(true);
				}}
				disabled={loading}
			>
				{loading ? "Signing in..." : "Sign in with GitHub"}
			</button>
		);
	}

	return (
		<div className="flex flex-wrap items-center gap-4">
			{session.user?.image && (
				<Image className="rounded-full" width={48} height={48} src={session.user.image} alt="" />
			)}
			<div className="flex-1">
				<p className="font-medium">{session.user?.name}</p>
				<p className="text-sm text-neutral-600 dark:text-neutral-400">{session.user?.email}</p>
			</div>
			<button
				className="rounded-md border border-neutral-300 px-4 py-2 text-sm hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00C98D]"
				onClick={() => signOut()}
			>
				Sign out
			</button>
		</div>
	);
}

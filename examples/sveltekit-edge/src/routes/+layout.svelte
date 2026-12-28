<script lang="ts">
	import type { LayoutProps } from './$types';
	import '../app.css';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<title>SvelteKit Edge Guest Book</title>
</svelte:head>

<main>
	{@render children()}
</main>

<style>
	main {
		max-width: 100ch;
		margin: 0 auto;
		padding: 1rem;
	}

	main > :global(* + *),
	:global(.flow > * + *) {
		margin-top: var(--flow-space, 1em);
	}
</style>

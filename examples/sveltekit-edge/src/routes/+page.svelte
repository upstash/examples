<script lang="ts">
	import type { PageProps } from './$types';
	import { slide } from 'svelte/transition';
	import { enhance } from '$app/forms';

	let { data, form }: PageProps = $props();

	let { visited, current_city } = $derived(data);
	let cities = $derived(visited.map((v) => v.city.split(', ')));
	let countries = $derived([...new Set(cities.map((c) => c[1]))].sort());
</script>

<svelte:head>
	<title>SvelteKit Edge Guest Book</title>
</svelte:head>

<h1>SvelteKit Edge Guest Book</h1>

{#if form?.signed}
	<p>Thanks for signing the guest book!</p>
{:else}
	<p>
		We see you're from {current_city}. Would you like to sign the guest book?
	</p>
	<form action="/" method="post" {@attach enhance()}>
		<button>I was here</button>
	</form>
{/if}

{#if visited.length > 0}
	<p>
		This page has been visited by guests from {visited.length} cities and {countries.length} countries.
	</p>
	<div class="grid">
		<div class="flow">
			<h2>Cities</h2>
			<ul>
				{#each visited as visit (visit.city)}
					<li in:slide>{visit.city} ({visit.count})</li>
				{/each}
			</ul>
		</div>
		<div class="flow">
			<h2>Countries</h2>
			<ul>
				{#each countries as country (country)}
					<li in:slide>{country}</li>
				{/each}
			</ul>
		</div>
	</div>
{:else}
	<p>No one has signed the guest book yet.</p>
{/if}

<style>
	.grid {
		display: grid;
		align-items: baseline;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 1rem;
	}
</style>

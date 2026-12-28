<script lang="ts">
	import type { Cat } from '#lib/types/index.ts';
	import { cn } from '#lib/utils/class-utils.ts';
	import CatIcon from '@lucide/svelte/icons/cat';
	import { createMutation } from '@tanstack/svelte-query';
	import { TRPCClientError } from '@trpc/client';
	import { toast } from 'svelte-sonner';
	import { fade, scale } from 'svelte/transition';
	import { page } from '$app/state';
	import { api } from '#lib/api/api.ts';
	import CatPawIcon from './CatPawIcon.svelte';

	let { cat, onhighfive }: { cat: Cat; onhighfive: () => void } = $props();

	const TOAST_DURATION = 1500;

	let showIcon = $state(false);

	const highfive = createMutation(() =>
		api(page).public.cat.highfive.mutationOptions({
			onSuccess: () => {
				onhighfive();
				toast.success('Highfived!', { duration: TOAST_DURATION });

				showIcon = true;
				setTimeout(() => (showIcon = false), TOAST_DURATION);
			},
			onError: (err: unknown) => {
				// Could potentially JSON.parse(err.message) to get the limit and remaining values.
				const rateLimited =
					err instanceof TRPCClientError && err.data?.code === 'TOO_MANY_REQUESTS';

				toast.error(
					rateLimited ? 'Sorry, you can only highfive 1 cat per minute.' : 'Unknown error'
				);
			}
		})
	);
</script>

<li
	class="col-span-1 flex flex-col relative group divide-y divide-gray-200 rounded-lg bg-white text-center shadow"
>
	<div class="flex flex-1 flex-col p-8">
		<div class="relative">
			<div class="absolute -top-4 -left-4">
				<div
					class="relative inline-flex group-hover:scale-[130%] group-hover:rotate-0 -rotate-[20deg] items-center p-1 h-9 w-9 justify-center rounded-full border border-transparent shadow-sm text-sm font-medium text-white bg-red-500 hover:bg-red-600 focus:outline-hidden focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition ease-in-out duration-150"
				>
					<CatIcon class="h-5 w-5" />
				</div>
			</div>

			{#if showIcon}
				<div
					in:scale={{ duration: 200, start: 0.2 }}
					out:fade={{ duration: 100 }}
					class="top-1/2 absolute left-1/2 transform rotate-[10deg] -translate-x-1/2 -translate-y-1/2"
				>
					<div class="flex w-full justify-center text-center items-center flex-col text-white">
						<CatPawIcon class="h-48 w-48" />
					</div>
				</div>
			{/if}

			<img class="mx-auto h-64 w-64 shrink-0 rounded-xl" src={cat.url} alt="{cat.name} portrait" />
		</div>

		<h3 class="mt-6 text-xl font-bold">
			This is {cat.name}
		</h3>

		<dl class="mt-1 flex grow flex-col justify-between">
			<dt class="sr-only">Description</dt>
			<dd class="text-base text-gray-500">
				{cat.description}
			</dd>

			<dt class="sr-only">Highfives</dt>
			<dd class="mt-3">
				<span
					class="inline-flex items-center rounded-full bg-green-50 px-2 py-1 text-sm font-medium text-green-700 ring-1 ring-inset ring-green-600/20"
				>
					<CatIcon class="h-4 w-4 mr-1" />

					{#if cat.highfives === 0 || cat.highfives === null}
						0 Highfives
					{:else if cat.highfives === 1}
						{cat.highfives}
						Highfive
					{:else}
						{cat.highfives}
						Highfives
					{/if}
				</span>
			</dd>
		</dl>
	</div>

	<div>
		<div class="-mt-px flex divide-x divide-gray-200">
			<div class="flex relative w-0 flex-1">
				<button
					disabled={highfive.isPending}
					onclick={() => highfive.mutate({ id: cat.id })}
					class={cn(
						'relative -mr-px group inline-flex w-0 flex-1 items-center justify-center gap-x-3 rounded-bl-lg border border-transparent py-4 text-base font-bold uppercase text-red-500',
						highfive.isPending && 'cursor-wait opacity-50'
					)}
				>
					High five
				</button>
			</div>
		</div>
	</div>
</li>

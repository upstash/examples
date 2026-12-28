<script lang="ts">
	import { Eye, EyeOff } from '@lucide/svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import Input from './Input.svelte';

	let props: HTMLInputAttributes = $props();

	let revealed = $state(false);
</script>

<div class="relative">
	<button
		onclick={() => (revealed = !revealed)}
		type="button"
		aria-label={revealed ? 'Hide password' : 'Show password'}
		class="absolute top-0 left-0 h-full border-r border-white/20 px-2.5 text-gray-400"
	>
		{#if revealed}
			<Eye class="h-4 w-4" />
		{:else}
			<EyeOff class="h-4 w-4" />
		{/if}
	</button>

	<Input {...props} type={revealed ? 'text' : 'password'} required class="pl-12" />
</div>

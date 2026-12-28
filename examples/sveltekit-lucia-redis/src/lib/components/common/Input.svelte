<script lang="ts">
	import { cn } from '#lib/utils/cn.ts';
	import type { HTMLInputAttributes } from 'svelte/elements';

	let { class: className, ...rest }: HTMLInputAttributes = $props();
</script>

<input
	class={cn(
		'block w-full rounded-md border-0 bg-black py-2 text-white shadow-xs ring-1 ring-inset ring-white/20 focus:ring-2 focus:ring-inset focus:ring-upstash sm:text-sm sm:leading-6',
		className
	)}
	{...rest}
/>

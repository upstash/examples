<script lang="ts">
	import { cn } from '#lib/utils/cn.ts';
	import type { HTMLAttributes } from 'svelte/elements';

	let { class: className, children, ...rest }: HTMLAttributes<HTMLDivElement> = $props();
</script>

<div
	class={cn(
		'container relative h-full flex-col items-center justify-center sm:grid lg:max-w-none lg:grid-cols-2 lg:px-0',
		className
	)}
	{...rest}
>
	{@render children?.()}
</div>

<script lang="ts">
	import { cn } from '#lib/utils/cn.ts';
	import type { HTMLAttributes } from 'svelte/elements';

	let { class: className, children }: HTMLAttributes<HTMLDivElement> = $props();
</script>

<div class={cn('relative hidden h-full flex-col p-10 text-white lg:flex', className)}>
	{@render children?.()}
</div>

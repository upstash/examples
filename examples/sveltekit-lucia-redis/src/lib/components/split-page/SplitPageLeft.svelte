<script lang="ts">
	import { cn } from '#lib/utils/cn.ts';
	import type { HTMLAttributes } from 'svelte/elements';

	let { class: className, children }: HTMLAttributes<HTMLElement> = $props();
</script>

<section class={cn('py-32 lg:py-0', className)}>
	<div class="p-4 md:p-8">
		<div class="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
			{@render children?.()}
		</div>
	</div>
</section>

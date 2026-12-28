<script lang="ts">
	import { cn } from '#lib/utils/cn.ts';

	let {
		class: className,
		backgroundImage = '/side-pic.jpeg'
	}: { class?: string; backgroundImage?: string } = $props();
</script>

<div
	class={cn('absolute inset-0 bg-cover', className)}
	style:background-image="url({backgroundImage})"
></div>

<!-- bottom black to transparent top-->
<div class="absolute inset-0 bg-linear-to-t from-black to-transparent"></div>

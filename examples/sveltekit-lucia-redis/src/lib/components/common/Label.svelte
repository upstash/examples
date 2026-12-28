<script lang="ts">
	import type { HTMLLabelAttributes } from 'svelte/elements';

	let { children, ...rest }: HTMLLabelAttributes = $props();
</script>

<label class="block text-sm font-medium leading-6 text-white" {...rest}>
	{@render children?.()}
</label>

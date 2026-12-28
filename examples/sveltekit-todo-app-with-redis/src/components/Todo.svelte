<script lang="ts">
	import type { Todo } from '#lib/types.ts';

	let { todo }: { todo: Todo } = $props();
</script>

<div class="todo">
	<form action="?/change" method="post">
		<input type="hidden" name="todo" value={JSON.stringify(todo)} />

		<button class="checkbox" aria-label="Mark todo as {todo.status ? 'not done' : 'done'}">
			{todo.status ? '✓' : ''}
		</button>
	</form>

	<span class="text">{todo.text}</span>

	<form action="?/delete" method="post">
		<input type="hidden" name="id" value={todo.id} />
		<button class="delete" aria-label="Delete todo">✕</button>
	</form>
</div>

<script lang="ts">
	import type { PageProps } from './$types';
	import '../app.css';

	import TodoItem from '../components/Todo.svelte';

	let { data }: PageProps = $props();

	let uncheckedTodos = $derived(data.todos.filter((todo) => !todo.status));
	let checkedTodos = $derived(data.todos.filter((todo) => todo.status));
</script>

<svelte:head>
	<title>Todos</title>
</svelte:head>

<main>
	<h1>Todos</h1>
	<p class="description">A todo list built with SvelteKit, and stored in Upstash Redis.</p>

	<form action="?/new" method="post">
		<input
			type="text"
			name="text"
			autofocus
			aria-label="Add todo"
			placeholder="What needs to be done?"
			required
		/>
		<button>Add</button>
	</form>

	{#if !data.todos.length}
		<p class="empty">No todos yet. Add the first one above.</p>
	{/if}

	{#if uncheckedTodos.length}
		<div class="todos">
			{#each uncheckedTodos as todo (todo.id)}
				<TodoItem {todo} />
			{/each}
		</div>
	{/if}

	{#if checkedTodos.length}
		<div class="todos todos-done">
			{#each checkedTodos as todo (todo.id)}
				<TodoItem {todo} />
			{/each}
		</div>
	{/if}

	<p class="source">
		<a
			target="_blank"
			href="https://github.com/upstash/examples/tree/main/examples/sveltekit-todo-app-with-redis"
		>
			View source on GitHub
		</a>
	</p>
</main>

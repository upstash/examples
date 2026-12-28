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

<main class="container">
	<form class="new" action="?/new" method="post">
		<input
			type="text"
			name="text"
			autofocus
			aria-label="Add todo"
			class="input"
			placeholder="What needs to be done?"
		/>
	</form>

	<div class="todos">
		{#each uncheckedTodos as todo (todo.id)}
			<TodoItem {todo} />
		{/each}
	</div>

	{#if checkedTodos.length}
		<div class="todos todos-done">
			{#each checkedTodos as todo (todo.id)}
				<TodoItem {todo} />
			{/each}
		</div>
	{/if}

	<p class="repo-link">
		<a
			target="_blank"
			href="https://github.com/upstash/examples/tree/main/examples/sveltekit-todo-app-with-redis"
		>
			View source on GitHub
		</a>
	</p>
</main>

<style>
	.repo-link {
		margin-top: 2rem;
		text-align: center;
	}

	.todos {
		margin-top: 1.5rem;
	}

	.todos.todos-done {
		background-color: var(--gray-100);
		color: var(--gray-500);
		border-radius: var(--rounded-md);
	}
</style>

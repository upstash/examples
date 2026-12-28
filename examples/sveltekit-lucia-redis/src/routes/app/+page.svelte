<script lang="ts">
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { Button } from '#lib/components/common/index.ts';
	import { SIGNIN_PATH } from '#lib/utils/constants.ts';

	async function handleSignOut() {
		const response = await fetch('/auth/signout', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			}
		});

		if (response.ok) {
			goto(resolve(SIGNIN_PATH), {
				replace: true,
				refreshAll: true
			});
		}
	}
</script>

<div class="h-full flex-col space-y-4 min-h-screen items-center bg-black flex justify-center">
	<div>
		<h1 class="text-xl text-white sm:text-2xl font-bold">Authenticated page</h1>
	</div>

	<div class="flex items-center justify-center">
		<Button onclick={handleSignOut}>Sign out</Button>
	</div>
</div>

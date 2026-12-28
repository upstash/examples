<script lang="ts">
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { Button, Input, Label, Logo, PasswordInput } from '#lib/components/common/index.ts';
	import {
		SplitPage,
		SplitPageImage,
		SplitPageLeft,
		SplitPageRight
	} from '#lib/components/split-page/index.ts';
	import { SIGNIN_PATH } from '#lib/utils/constants.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let loading = $state(false);
</script>

<SplitPage class="bg-black">
	<SplitPageLeft>
		<a href={resolve('/')}>
			<Logo class="w-32 mx-auto" />
		</a>

		<div class="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
			<div class="flex flex-col space-y-2 text-center">
				<h1 class="text-2xl text-white font-semibold tracking-tight">Sign up for an account</h1>

				<p class="text-sm text-gray-500">
					Already have an account?

					<a href={resolve(SIGNIN_PATH)} class="underline underline-offset-4 hover:text-white">
						Sign in
					</a>
				</p>
			</div>

			<form
				method="POST"
				{@attach enhance(() => {
					loading = true;

					return async ({ update }) => {
						await update();
						loading = false;
					};
				})}
			>
				{#if form && form.error}
					<div class="text-center p-2 bg-red-200 text-red-900 rounded-sm mb-4 text-sm">
						Error: {form.error}
					</div>
				{/if}

				<div class="grid gap-2.5">
					<div class="grid gap-1">
						<Label for="email">Email</Label>
						<Input
							id="email"
							value={data.defaultAuthFormValues.email}
							name="email"
							placeholder="Email"
							type="email"
							autocapitalize="none"
							autocomplete="email"
							autocorrect="off"
							required={true}
						/>
					</div>

					<div class="grid gap-1">
						<Label for="password">Password</Label>
						<PasswordInput
							id="password"
							name="password"
							placeholder="Password"
							autocomplete="new-password"
							value={data.defaultAuthFormValues.password}
						/>
					</div>

					<div class="grid gap-1">
						<Label for="passwordConfirmation">Confirm password</Label>
						<PasswordInput
							name="passwordConfirmation"
							placeholder="Repeat password"
							id="passwordConfirmation"
							autocomplete="new-password"
							value={data.defaultAuthFormValues.passwordConfirmation}
						/>
					</div>

					<div class="col-span-full mt-6">
						<Button type="submit" class="w-full" disabled={loading}>
							{#if loading}
								Loading...
							{:else}
								Sign up
							{/if}
						</Button>
					</div>
				</div>
			</form>
		</div>
	</SplitPageLeft>

	<SplitPageRight>
		<SplitPageImage class="bg-cover bg-bottom" />

		<div class="relative z-20 mt-auto">
			<blockquote class="space-y-2">
				<p class="text-lg">
					Upstash is my go to solution for serverless Redis. It's fast, freakishly reliable and easy
					to use.
				</p>

				<footer class="text-sm">
					<a href="https://chrisjayden.com" target="_blank">- Chris Jayden </a>
				</footer>
			</blockquote>
		</div>
	</SplitPageRight>
</SplitPage>

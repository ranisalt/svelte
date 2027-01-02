<script lang="ts">
	let { fast, slow, never, next, visible } = $props();

	let promise = $state.raw(never);
	let value = $state.raw(never);
	let thenable = $state.raw(never);
	let shown = $state(true);
	let mismatched = $state(visible);

	const x = await fast;

	function update() {
		promise = next;
		value = 'value';
		thenable = { then: (fulfil: (value: string) => void) => fulfil('thenable') };
		shown = false;
		mismatched = true;
	}
</script>

<button onclick={update}>update</button>

{#if x}
	<p>{await slow}</p>
	<p>{#await promise}pending{:then result}{result}{/await}</p>
	<p>{#await value}pending{:then result}{result}{/await}</p>
	<p>{#await thenable}pending{:then result}{result}{/await}</p>
	<p>{#if shown}shown{:else}hidden{/if}</p>
	<p>{#if mismatched}on{:else}off{/if}</p>
{/if}

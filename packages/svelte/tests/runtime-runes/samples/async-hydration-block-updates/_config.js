import { tick } from 'svelte';
import { test } from '../../test';

const deferred = () => /** @type {PromiseWithResolvers<string>} */ (Promise.withResolvers());

const fast = deferred();
const slow = deferred();
const next = deferred();
const never = new Promise(() => {});

// The batch that hydrates the blocks stays pending because of `slow`. The blocks are onscreen already,
// so when that batch commits, it must not undo what other batches selected in the meantime
export default test({
	mode: ['hydrate'],
	server_props: { fast: 'fast', slow: 'slow', never, next: never, visible: true },
	props: { fast: fast.promise, slow: slow.promise, never, next: next.promise, visible: false },

	async test({ assert, target }) {
		const [update] = target.querySelectorAll('button');
		const blocks = () => Array.from(target.querySelectorAll('p'), (p) => p.textContent);

		fast.resolve('fast');
		await tick();
		assert.deepEqual(blocks(), ['slow', 'pending', 'pending', 'pending', 'shown', 'off']);

		update.click();
		next.resolve('next');
		await tick();
		const updated = ['slow', 'next', 'value', 'thenable', 'hidden', 'on'];
		assert.deepEqual(blocks(), updated);

		slow.resolve('slow');
		await tick();
		assert.deepEqual(blocks(), updated);
	}
});

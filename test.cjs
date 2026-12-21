const test = require('node:test');
const assert = require('node:assert/strict');
const { ShapelessAi } = require('./dist/nodes/ShapelessAi/ShapelessAi.node');
const node = new ShapelessAi();

for (const [version, params, expected] of [
	[1, { status: 'published' }, { limit: 50, status: 'published' }],
	[1.1, { filters: { status: 'scheduled' }, limit: 200 }, { limit: 200, status: 'scheduled' }],
	[1.1, { filters: { status: '' } }, { limit: 50 }],
	[1.1, {}, { limit: 50 }],
]) {
	test('Get Many v' + version + ' ' + JSON.stringify(params), async () => {
		const calls = [];
		const [items] = await node.execute.call({
			getInputData: () => [{}],
			getNode: () => ({ typeVersion: version }),
			getNodeParameter: (key, i, fallback) => ({ resource: 'post', operation: 'getAll', limit: 50, ...params })[key] ?? fallback,
			helpers: { httpRequestWithAuthentication: async (cred, request) => {
				calls.push(request);
				return { posts: [{ id: 'one' }], truncated: true };
			} },
		});
		assert.deepEqual(calls.map(r => [r.method, r.url, r.qs]), [['GET', 'https://shapelessai.com/api/posts', expected]]);
		assert.deepEqual(items, [{ json: { id: 'one' }, pairedItem: 0 }]);
	});
}
test('Account output excludes tracked or inactive accounts', async () => {
	const [items] = await node.execute.call({
		getInputData: () => [{}],
		getNodeParameter: key => key === 'resource' ? 'account' : 'getAll',
		helpers: { httpRequestWithAuthentication: async () => ({ connections: [
			{ id: 'demo', platform: 'mastodon', handle: '@demo', displayName: 'Demo', mode: 'oauth', status: 'active' },
			{ mode: 'tracked', status: 'active' }, { mode: 'oauth', status: 'expired' },
		] }) },
	});
	assert.deepEqual(items.map(i => i.json), [{ connectionId: 'demo', platform: 'mastodon', handle: '@demo', name: 'Demo' }]);
});
test('n8n displays the original field only on saved v1 nodes', () => {
	const { NodeHelpers } = require('n8n-workflow');
	const fields = node.description.properties.filter(p => ['status', 'filters'].includes(p.name));
	for (const [typeVersion, expected] of [[1, 'status'], [1.1, 'filters']]) {
		const visible = fields.filter(p => NodeHelpers.displayParameter(
			{ resource: 'post', operation: 'getAll' }, p, { typeVersion }, node.description,
		));
		assert.deepEqual(visible.map(p => p.name), [expected]);
	}
});

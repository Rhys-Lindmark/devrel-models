import assert from 'node:assert/strict';
import test from 'node:test';
import { build, markdown, html, isBase } from '../src/models.js';

const NOW = Date.UTC(2026, 11, 15);
const s = (iso) => Date.parse(iso) / 1000;
const m = (id, created, prompt, completion, extra = {}) => ({
	id, name: id, created: s(created), context_length: 1048576,
	pricing: { prompt, completion }, supported_parameters: ['tools', 'reasoning'], ...extra,
});
const raw = [
	m('anthropic/claude-new', '2026-12-10', '0.000002', '0.00001'),
	m('anthropic/claude-old', '2025-01-10', '0.000003', '0.000015'),
	m('deepseek/cheap', '2026-11-01', '0.0000001', '0.0000004', { is_open_weight: true }),
	m('deepseek/cheap:free', '2026-11-01', '0', '0'),
	m('~google/alias-latest', '2026-12-01', '0.000001', '0.000005'),
	m('openrouter/auto', '2026-12-01', '0', '0'),
	m('qwen/no-tools', '2026-12-01', '0.00000001', '0.00000001', { supported_parameters: [] }),
];

test('variants, aliases and routers are left out', () => {
	assert.deepEqual(raw.filter(isBase).map((x) => x.id), ['anthropic/claude-new', 'anthropic/claude-old', 'deepseek/cheap', 'qwen/no-tools']);
});

test('newest first per lab, recent window, cheapest agentic needs tools', () => {
	const d = build(raw, NOW);
	assert.equal(d.newestByLab.find((g) => g.lab === 'anthropic').models[0].id, 'anthropic/claude-new');
	assert.deepEqual(d.recent.map((x) => x.id), ['anthropic/claude-new', 'qwen/no-tools']);
	assert.equal(d.cheapAgentic[0].id, 'deepseek/cheap');
	assert.ok(!d.cheapAgentic.some((x) => x.id === 'qwen/no-tools'));
	assert.ok(!d.cheapAgentic.some((x) => x.id === 'anthropic/claude-old'), 'older than a year');
	assert.equal(d.all.find((x) => x.id === 'deepseek/cheap').input_per_m, 0.1);
});

test('markdown and html carry the IDs, the agent snippet and no raw HTML injection', () => {
	const evil = [...raw, m('meta/<script>x</script>', '2026-12-12', '0.000001', '0.000001')];
	const d = build(evil, NOW);
	const md = markdown(d);
	assert.match(md, /`anthropic\/claude-new`/);
	assert.match(md, /fetch https:\/\/ai\.rhyslindmark\.com\/auto-devrel\/models\.md/);
	const page = html(d);
	assert.ok(!page.includes('<script>x</script>'));
	assert.match(page, /rel="alternate" type="text\/markdown"/);
});

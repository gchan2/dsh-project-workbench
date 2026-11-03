import test from 'node:test';
import assert from 'node:assert/strict';
import { parseGenerateArgs, buildInstruction } from '../lib.js';

test('parseGenerateArgs 解析合法 JSON 并去除首尾空白', () => {
  const r = parseGenerateArgs(JSON.stringify({ projectName: ' 支付系统 ', requirements: '支持微信支付' }));
  assert.equal(r.error, undefined);
  assert.equal(r.projectName, '支付系统');
  assert.equal(r.requirements, '支持微信支付');
});

test('parseGenerateArgs 拒绝空项目名', () => {
  assert.ok(parseGenerateArgs(JSON.stringify({ projectName: '', requirements: 'x' })).error);
});

test('parseGenerateArgs 拒绝空需求', () => {
  assert.ok(parseGenerateArgs(JSON.stringify({ projectName: 'x', requirements: '  ' })).error);
});

test('parseGenerateArgs 拒绝非法 JSON', () => {
  assert.ok(parseGenerateArgs('not-json').error);
});

test('parseGenerateArgs 拒绝空输入', () => {
  assert.ok(parseGenerateArgs('').error);
});

test('buildInstruction 包含项目名/需求/空间/项目/任务类型', () => {
  const s = buildInstruction('支付系统', '支持微信支付', { space: 'TEAM', project: 'PROJ' });
  assert.ok(s.includes('支付系统'));
  assert.ok(s.includes('支持微信支付'));
  assert.ok(s.includes('TEAM'));
  assert.ok(s.includes('PROJ'));
  assert.ok(s.includes('Epic'));
  assert.ok(s.includes('PRD'));
});

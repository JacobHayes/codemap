import * as fc from 'fast-check';
import { expect, test } from 'vitest';
import { AXES, DEFAULT_STATE, parseState, serializeState, type UrlState } from './urlState';

const word = fc.stringMatching(/^[a-z][a-z0-9_.-]{0,8}$/);
const stateArb: fc.Arbitrary<UrlState> = fc.record({
  view: fc.constantFrom('map', 'xtab', 'areas'),
  path: fc.array(word, { maxLength: 4 }).map((parts) => parts.join('/')),
  role: fc.option(word, { nil: null }),
  concern: fc.option(word, { nil: null }),
  language: fc.option(word, { nil: null }),
  kind: fc.option(word, { nil: null }),
  includeGenerated: fc.boolean(),
  rows: fc.constantFrom(...AXES),
  cols: fc.constantFrom(...AXES),
  size: word,
  color: fc.option(word, { nil: null }),
  selected: fc.option(word, { nil: null }),
  area: fc.option(word, { nil: null }),
  source: fc.option(word, { nil: null }),
  lines: fc.option(word, { nil: null }),
});

test('the stock view is the bare address', () => {
  expect(serializeState(DEFAULT_STATE)).toBe('');
  expect(parseState('')).toEqual(DEFAULT_STATE);
});

test('a state survives the round trip through the address', async () => {
  await fc.assert(
    fc.property(stateArb, (state) => {
      expect(parseState(serializeState(state))).toEqual(state);
    }),
  );
});

test('only values that differ from the defaults are written', () => {
  const state = { ...DEFAULT_STATE, role: 'test', size: 'tokens' };
  expect(Array.from(new URLSearchParams(serializeState(state)).keys()).sort()).toEqual([
    'role',
    'size',
  ]);
});

test('leaving generated code out is the default and only including it is written', () => {
  expect(parseState('').includeGenerated).toBe(false);
  expect(serializeState({ ...DEFAULT_STATE, includeGenerated: true })).toBe(
    '?include-generated=true',
  );
});

test('slashes in a drill path stay readable', () => {
  expect(serializeState({ ...DEFAULT_STATE, path: 'crates/core/src' })).toBe(
    '?path=crates/core/src',
  );
});

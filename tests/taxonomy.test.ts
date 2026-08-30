import test from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES } from '../config/taxonomy.ts';

test('CATEGORIES includes Prompts category', () => {
  assert.ok((CATEGORIES as readonly string[]).includes('Prompts'), 'CATEGORIES must include Prompts');
});

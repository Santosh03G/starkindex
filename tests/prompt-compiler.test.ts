import test from 'node:test';
import assert from 'node:assert/strict';
import { extractPromptVariables, compilePromptTemplate } from '../lib/tree-layout.ts';

test('extractPromptVariables extracts unique variables with mustache syntax', () => {
  const prompt = 'Act as an expert in {{domain}}. Please analyze {{target}} and compare {{target}} with {{baseline}}.';
  const vars = extractPromptVariables(prompt);
  assert.deepEqual(vars, ['domain', 'target', 'baseline']);
});

test('extractPromptVariables handles trimmed whitespace within brackets', () => {
  const prompt = 'Analyze {{  topic  }} with style {{ style  }}.';
  const vars = extractPromptVariables(prompt);
  assert.deepEqual(vars, ['topic', 'style']);
});

test('extractPromptVariables returns empty array for prompt without variables', () => {
  const prompt = 'Static prompt with no placeholders.';
  const vars = extractPromptVariables(prompt);
  assert.deepEqual(vars, []);
});

test('compilePromptTemplate replaces variable placeholders with provided values', () => {
  const template = 'You are a {{role}}. Write a {{type}} about {{topic}} for {{role}}.';
  const variables = {
    role: 'Sensei',
    type: 'guide',
    topic: 'Chakra Control',
  };
  const compiled = compilePromptTemplate(template, variables);
  assert.equal(compiled, 'You are a Sensei. Write a guide about Chakra Control for Sensei.');
});

test('compilePromptTemplate preserves unprovided variables or handles empty inputs gracefully', () => {
  const template = 'Hello {{name}}, welcome to {{place}}!';
  const variables = { name: 'Naruto' };
  const compiled = compilePromptTemplate(template, variables);
  assert.equal(compiled, 'Hello Naruto, welcome to {{place}}!');
});

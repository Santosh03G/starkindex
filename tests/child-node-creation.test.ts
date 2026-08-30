import test from 'node:test';
import assert from 'node:assert/strict';
import { createChildPromptNode } from '../lib/tree-layout.ts';

test('createChildPromptNode throws error if required parameters are missing', async () => {
  const mockSupabase = {};
  await assert.rejects(
    async () => {
      await createChildPromptNode(mockSupabase, {
        parentId: '',
        title: 'Child Prompt',
        promptText: 'Some prompt',
      });
    },
    {
      message: 'Missing required fields for child prompt creation',
    }
  );

  await assert.rejects(
    async () => {
      await createChildPromptNode(mockSupabase, {
        parentId: 'parent-123',
        title: '',
        promptText: 'Some prompt',
      });
    },
    {
      message: 'Missing required fields for child prompt creation',
    }
  );

  await assert.rejects(
    async () => {
      await createChildPromptNode(mockSupabase, {
        parentId: 'parent-123',
        title: 'Child Prompt',
        promptText: '',
      });
    },
    {
      message: 'Missing required fields for child prompt creation',
    }
  );
});

test('createChildPromptNode successfully performs 3-step insertion', async () => {
  const calls: string[] = [];
  const insertedData: Record<string, any> = {};

  const mockSupabase = {
    from: (table: string) => {
      calls.push(`from:${table}`);
      return {
        insert: (data: any) => {
          calls.push(`insert:${table}`);
          insertedData[table] = data;
          return {
            select: () => ({
              single: async () => ({
                data: { id: 'child-item-456' },
                error: null,
              }),
            }),
            then: (resolve: any) => resolve({ error: null }),
            error: null,
          };
        },
      };
    },
  };

  const result = await createChildPromptNode(mockSupabase, {
    parentId: 'parent-123',
    title: 'New Sub Jutsu',
    summary: 'Sub prompt summary',
    promptText: 'Perform {{action}} on target.',
  });

  assert.deepEqual(result, { id: 'child-item-456' });
  assert.equal(insertedData.items.title, 'New Sub Jutsu');
  assert.equal(insertedData.items.category, 'Prompts');
  assert.equal(insertedData.items.type, 'skill');
  assert.equal(insertedData.items.summary, 'Sub prompt summary');

  assert.equal(insertedData.item_content.item_id, 'child-item-456');
  assert.equal(insertedData.item_content.body.instructions, 'Perform {{action}} on target.');
  assert.equal(insertedData.item_content.body.model_target, 'Universal');

  assert.equal(insertedData.item_links.from_item_id, 'parent-123');
  assert.equal(insertedData.item_links.to_item_id, 'child-item-456');
  assert.equal(insertedData.item_links.relationship, 'uses');
});

test('createChildPromptNode rolls back item if item_content insertion fails', async () => {
  const deletedItems: string[] = [];

  const mockSupabase = {
    from: (table: string) => {
      if (table === 'items') {
        return {
          insert: () => ({
            select: () => ({
              single: async () => ({
                data: { id: 'child-to-rollback' },
                error: null,
              }),
            }),
          }),
          delete: () => ({
            eq: async (col: string, val: string) => {
              deletedItems.push(`${col}:${val}`);
              return { error: null };
            },
          }),
        };
      }
      if (table === 'item_content') {
        return {
          insert: async () => ({
            error: new Error('Database constraint violation on item_content'),
          }),
        };
      }
      return {};
    },
  };

  await assert.rejects(
    async () => {
      await createChildPromptNode(mockSupabase, {
        parentId: 'parent-123',
        title: 'Failing Child',
        promptText: 'Instructions',
      });
    },
    /Database constraint violation on item_content/
  );

  assert.deepEqual(deletedItems, ['id:child-to-rollback']);
});

test('createChildPromptNode rolls back item and content if item_links insertion fails', async () => {
  const deletedRecords: string[] = [];

  const mockSupabase = {
    from: (table: string) => {
      if (table === 'items') {
        return {
          insert: () => ({
            select: () => ({
              single: async () => ({
                data: { id: 'child-link-fail' },
                error: null,
              }),
            }),
          }),
          delete: () => ({
            eq: async (col: string, val: string) => {
              deletedRecords.push(`items:${col}:${val}`);
              return { error: null };
            },
          }),
        };
      }
      if (table === 'item_content') {
        return {
          insert: async () => ({ error: null }),
          delete: () => ({
            eq: async (col: string, val: string) => {
              deletedRecords.push(`item_content:${col}:${val}`);
              return { error: null };
            },
          }),
        };
      }
      if (table === 'item_links') {
        return {
          insert: async () => ({
            error: new Error('Failed to insert item_links relationship'),
          }),
        };
      }
      return {};
    },
  };

  await assert.rejects(
    async () => {
      await createChildPromptNode(mockSupabase, {
        parentId: 'parent-123',
        title: 'Failing Links Child',
        promptText: 'Instructions',
      });
    },
    /Failed to insert item_links relationship/
  );

  assert.deepEqual(deletedRecords, [
    'item_content:item_id:child-link-fail',
    'items:id:child-link-fail',
  ]);
});


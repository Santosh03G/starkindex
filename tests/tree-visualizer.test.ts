import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateBezierPath, partitionTreeNodes, type TreeNode, type TreeLink } from '../lib/tree-layout.ts';

test('calculateBezierPath generates valid cubic bezier curve path with offset', () => {
  const x1 = 100;
  const y1 = 50;
  const x2 = 300;
  const y2 = 150;
  const path = calculateBezierPath(x1, y1, x2, y2, 50);
  assert.equal(path, 'M 100 50 C 150 50, 250 150, 300 150');
});

test('partitionTreeNodes correctly partitions root and child nodes from links', () => {
  const rootId = 'root-1';
  const nodes: TreeNode[] = [
    { id: 'root-1', title: 'Root Prompt', summary: 'Root summary', category: 'Prompts', type: 'skill' },
    { id: 'child-1', title: 'Child Block 1', summary: 'Block 1', category: 'Prompts', type: 'skill' },
    { id: 'child-2', title: 'Child Block 2', summary: 'Block 2', category: 'Prompts', type: 'skill' },
    { id: 'other-1', title: 'Other Unrelated', summary: 'Other', category: 'Prompts', type: 'skill' },
  ];

  const links: TreeLink[] = [
    { from_item_id: 'root-1', to_item_id: 'child-1' },
    { from_item_id: 'root-1', to_item_id: 'child-2' },
    { from_item_id: 'other-1', to_item_id: 'root-1' }, // inbound link to root
  ];

  const { rootNode, childLinks, childNodes } = partitionTreeNodes(rootId, nodes, links);

  assert.equal(rootNode?.id, 'root-1');
  assert.equal(childLinks.length, 2);
  assert.deepEqual(childLinks.map(l => l.to_item_id).sort(), ['child-1', 'child-2']);
  assert.equal(childNodes.length, 2);
  assert.deepEqual(childNodes.map(n => n.id).sort(), ['child-1', 'child-2']);
});

import type { ItemType, Category } from '../config/taxonomy.ts';
import type { SkillContent, SiteContent, WorkflowContent, GitHubRepoContent } from './types.ts';

export interface TreeNode {
  id: string;
  title: string;
  summary: string;
  category: Category | string;
  type: ItemType | string;
  body?: SkillContent | SiteContent | WorkflowContent | GitHubRepoContent | null | any;
}

export interface TreeLink {
  from_item_id: string;
  to_item_id: string;
}

/**
 * Calculates a smooth cubic bezier SVG curve connecting two node points.
 */
export function calculateBezierPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  offset: number = 50
): string {
  const cp1_x = x1 + offset;
  const cp1_y = y1;
  const cp2_x = x2 - offset;
  const cp2_y = y2;
  return `M ${x1} ${y1} C ${cp1_x} ${cp1_y}, ${cp2_x} ${cp2_y}, ${x2} ${y2}`;
}

/**
 * Partitions loaded tree nodes and links into root node, outbound child links, and child nodes.
 */
export function partitionTreeNodes(
  rootId: string,
  treeNodes: TreeNode[],
  treeLinks: TreeLink[]
) {
  const rootNode = treeNodes.find((n) => n.id === rootId) || null;
  const childLinks = treeLinks.filter((l) => l.from_item_id === rootId);
  const childNodes = treeNodes.filter((n) => childLinks.some((l) => l.to_item_id === n.id));
  return { rootNode, childLinks, childNodes };
}

/**
 * Extracts unique variable names from a prompt template using {{varName}} syntax.
 */
export function extractPromptVariables(promptText: string): string[] {
  if (!promptText) return [];
  const regex = /\{\{([^}]+)\}\}/g;
  const foundVars: string[] = [];
  let match;
  while ((match = regex.exec(promptText)) !== null) {
    const v = match[1].trim();
    if (v && !foundVars.includes(v)) {
      foundVars.push(v);
    }
  }
  return foundVars;
}

/**
 * Replaces {{varName}} placeholders in template with provided variable values.
 */
export function compilePromptTemplate(
  promptText: string,
  variables: Record<string, string>
): string {
  if (!promptText) return '';
  let result = promptText;
  Object.entries(variables).forEach(([key, val]) => {
    const escaped = key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\{\\{\\s*${escaped}\\s*\\}\\}`, 'g');
    result = result.replace(regex, val);
  });
  return result;
}


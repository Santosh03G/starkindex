export type { ItemType, Category, Relationship } from '../config/taxonomy.ts';
import type { ItemType, Category, Relationship } from '../config/taxonomy.ts';

export interface Item {
  id: string;
  type: ItemType;
  title: string;
  summary: string | null;
  category: Category;
  tags: string[];
  source_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ItemContent {
  item_id: string;
  body: SiteContent | SkillContent | WorkflowContent | GitHubRepoContent;
}

export interface SiteContent {
  url: string;
  favicon: string | null;
  screenshot_url: string | null;
}

export interface GitHubRepoContent {
  url: string;
  favicon: string | null;
  screenshot_url: string | null;
  stars?: number;
  forks?: number;
}

export interface SkillContent {
  instructions: string;
  model_target: string;
  example_usage: string;
}

export interface WorkflowStep {
  order: number;
  title: string;
  description: string;
  linked_item_id: string | null;
}

export interface WorkflowContent {
  steps: WorkflowStep[];
}

export interface ItemLink {
  from_item_id: string;
  to_item_id: string;
  relationship: Relationship;
}

export interface Collection {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface CollectionItem {
  collection_id: string;
  item_id: string;
}

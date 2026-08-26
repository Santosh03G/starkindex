export const ITEM_TYPES = ['site', 'skill', 'workflow', 'github repo'] as const;
export type ItemType = typeof ITEM_TYPES[number];

export const CATEGORIES = ['Development', 'Design', 'Productivity', 'Writing'] as const;
export type Category = typeof CATEGORIES[number];

export const RELATIONSHIPS = ['depends_on', 'related_to', 'implements', 'uses'] as const;
export type Relationship = typeof RELATIONSHIPS[number];

-- Create tables
CREATE TABLE IF NOT EXISTS items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type VARCHAR(50) NOT NULL,
  title TEXT NOT NULL,
  summary TEXT,
  category VARCHAR(100) NOT NULL,
  tags TEXT[] DEFAULT '{}',
  source_url TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS item_content (
  item_id UUID PRIMARY KEY REFERENCES items(id) ON DELETE CASCADE,
  body JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS item_links (
  from_item_id UUID REFERENCES items(id) ON DELETE CASCADE,
  to_item_id UUID REFERENCES items(id) ON DELETE CASCADE,
  relationship VARCHAR(50) NOT NULL,
  PRIMARY KEY (from_item_id, to_item_id)
);

CREATE TABLE IF NOT EXISTS collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS collection_items (
  collection_id UUID REFERENCES collections(id) ON DELETE CASCADE,
  item_id UUID REFERENCES items(id) ON DELETE CASCADE,
  PRIMARY KEY (collection_id, item_id)
);

-- Enable RLS on all tables
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE item_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE item_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_items ENABLE ROW LEVEL SECURITY;

-- Create public read/write access policies for all tables
CREATE POLICY "Public full access" ON items FOR ALL TO public USING (true) WITH CHECK (true);
CREATE POLICY "Public full access" ON item_content FOR ALL TO public USING (true) WITH CHECK (true);
CREATE POLICY "Public full access" ON item_links FOR ALL TO public USING (true) WITH CHECK (true);
CREATE POLICY "Public full access" ON collections FOR ALL TO public USING (true) WITH CHECK (true);
CREATE POLICY "Public full access" ON collection_items FOR ALL TO public USING (true) WITH CHECK (true);

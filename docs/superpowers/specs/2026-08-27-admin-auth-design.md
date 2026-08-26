# StarkIndex — Administrative Authentication Specification

**Created**: 2026-08-27
**Status**: Approved

This specification defines the administrative authentication system for StarkIndex. The application restricts content creation, deletion, relationships creation, and settings management to authenticated administrators, while keeping reading access public.

---

## 1. Database Schema & RLS Policies (Supabase)

We restrict write actions to authenticated sessions using Supabase RLS.

### SQL Updates
```sql
-- Drop existing full public access policies
DROP POLICY IF EXISTS "Public full access" ON items;
DROP POLICY IF EXISTS "Public full access" ON item_content;
DROP POLICY IF EXISTS "Public full access" ON item_links;
DROP POLICY IF EXISTS "Public full access" ON collections;
DROP POLICY IF EXISTS "Public full access" ON collection_items;

-- Public Read-Only Access
CREATE POLICY "Public read access" ON items FOR SELECT TO public USING (true);
CREATE POLICY "Public read access" ON item_content FOR SELECT TO public USING (true);
CREATE POLICY "Public read access" ON item_links FOR SELECT TO public USING (true);
CREATE POLICY "Public read access" ON collections FOR SELECT TO public USING (true);
CREATE POLICY "Public read access" ON collection_items FOR SELECT TO public USING (true);

-- Authenticated Admin Write Access
CREATE POLICY "Admin write access" ON items FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin write access" ON item_content FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin write access" ON item_links FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin write access" ON collections FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin write access" ON collection_items FOR ALL TO authenticated USING (true) WITH CHECK (true);
```

---

## 2. Authentication Flow

1. **User Signups**: Disabled in UI. Accounts are created directly by database administrators inside the Supabase Auth portal.
2. **Login Page (`/login`)**: Email & Password validation. Successful sessions redirect to `/dashboard`.
3. **Logout Action**: Clears the Supabase user session and redirects to `/dashboard`.

---

## 3. UI Gating Rules

### Hidden for Anonymous Users:
1. "Import" navigation links in the header/mobile panels.
2. "Delete Item" and "Link to Item" controls in `/library/[id]`.
3. "New Collection" creation panels in `/collections`.
4. "Delete Collection" and "Add Item" in `/collections/[id]`.
5. Reset database actions in `/settings`.

### Protected Pages (Redirect to `/login` if unauthenticated):
* `/import`
* `/settings` (export is allowed, but destructive actions are hidden)

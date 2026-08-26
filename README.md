# 💥 STARKINDEX 💥

> **A premium, high-impact Manga & Neo-Brutalist bookmark catalog for tracking development sites, custom prompt instructions, workflows, and repositories.**

---

```
  ┌──────────────────────────────────────────────────────────┐
  │  [!] DECRYPTION REQUIRED: TAP LOGO 5 TIMES FOR DOSSIER    │
  └──────────────────────────────────────────────────────────┘
```

**StarkIndex** is a custom, configuration-driven developer catalog built with a tactile **Manga print aesthetic** (halftones, speech bubbles, ink stamps, speedline frames) and **Neo-brutalist layouts** (thick flat-black borders, solid drop shadows, high-contrast flat backgrounds). 

---

## 🎨 Immersive & Interactive Features

### 📖 The Bookcase Collections (`/collections`)
Curated bookmark lists are rendered as **standing volume spines on a bookshelf**. 
* **Vertical Title Alignment**: Titles are printed vertically along each book spine using native CSS writing-modes.
* **Flex-Width Expansion**: Hovering over a book spine initiates a smooth width transition (`w-16` to `w-64`) that slides the book out, revealing the description, date, and navigation options.

### 🔌 Live Jutsu Playground (Prompt Sandbox)
For **Skill** item types (Prompt guidelines), a variable sandbox is generated dynamically on the detail page:
* **Auto-Parser**: Parses prompt variables wrapped in `{{placeholders}}` (or single curly brackets).
* **Variable Textboxes**: Spawns custom text input fields dynamically for each placeholder.
* **Real-time Compiler**: Replaces placeholders in real-time, outputting the final compiled prompt in a stylized dialogue bubble ready to copy.

### 🧬 Theme-Adaptive Dependency Graph (`/graph`)
An interactive, force-directed 2D network map showing connected dependencies (`uses`, `related_to`, `depends_on`) between your assets:
* **Contrast Safeguard**: Custom canvas drawing logic detects the active HTML theme and automatically swaps strokes and node cards to fit light/dark mode variables seamlessly.
* **Target Collision Range**: Node collision bounds scale dynamically on hover for smooth target selection.

### 💨 Scrape Simulator & Global Manga Popups
* **Anime Scrape overlay (`/import`)**: Manually importing URLs displays a rotating speedline background overlay, a distressed `"SCRAPING"` rubber stamp, and scrolling terminal log feeds.
* **Global Action Bubbles**: Tapping buttons, anchors, or chips globally triggers random action bubble popups (e.g. `POW!`, `BAM!`, `SLAM!`, `BOOM!`) tilted at random angles with neon backgrounds.
* **Stateful Copy Buttons**: Stateful clipboard controllers copy resource URLs inline and toggle copy label status.

### 🔒 Easter Egg Authentication Gating
* **Dossier Unlock**: Rapidly clicking the logo 5 times within a 2.5s window triggers a glitch filter to unlock the decrypted dossier developer specifications page (`/about`).
* **Admin Authentication**: Destroying collections, adding links, and deleting records are restricted to authenticated admin sessions using Supabase authentication.

---

## 🛠️ Tech Stack & Architecture

* **Framework**: Next.js (App Router, Turbopack enabled)
* **Styling**: Tailwind CSS v4 (Fully CSS variable-driven)
* **Database**: Supabase (Postgres REST API client integration)
* **Icons & Components**: Lucide React, CMD.K Command Palette

---

## 🚀 Getting Started

### 1. Database Setup
Ensure your PostgreSQL database has the schema configured. Use the migration script located at `supabase/migrations/20260826000000_init.sql`.

### 2. Configure Environment variables
Create a `.env.local` file in the root directory:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-supabase-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 3. Install & Run
```bash
# Install dependencies
npm install

# Start local server (Turbopack)
npm run dev

# Compile production build
npm run build
```

---

```
  ┌──────────────────────────────────────────────────────────┐
  │              💥 BUILT WITH INTENT & PASSION 💥           │
  └──────────────────────────────────────────────────────────┘
```

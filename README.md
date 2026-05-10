# Scholia — Research Tracker

> A polished, offline-first reading and research management app for academics, students, and curious minds.

![Scholia Screenshot](./public/screenshot.png)

---

## ✨ Features

### 📚 Library Management
- Add books, research papers, and articles manually or via **auto-import** from arXiv URLs and DOIs (CrossRef)
- Filter by **type**, **status**, **priority**, and **tags** using dropdown menus with multi-tag support
- Sort by date added, title, progress, rating, or priority
- Switch between **grid** and **list** views
- Bulk select items to batch-delete or change status

### 📖 Item Detail View
- Track **reading progress** (current page / total pages with auto-calculated %)
- Interactive **star ratings**
- Tag management inline
- Reading session timer (Start / Log)
- Related items sidebar (by shared tags)

### 📝 Notes
- Rich-text note editor (TipTap) with format toolbar
- Multiple notes per item, sorted by date
- Inline confirm-popover for safe deletion (no browser dialogs)

### 🔦 Highlights
- Capture highlighted passages with optional page numbers and personal annotations
- **Group by page** toggle and sort by page or date added
- **Export as Markdown** to clipboard

### ✍️ AI-Assisted Drafts
- Full TipTap rich-text draft editor with Bold, Italic, H2, Lists, Blockquote, Code
- **AI Assist** dropdown (Sparkles button):
  - **Generate Summary** — key contributions, methodology, limitations, initial thoughts
  - **Suggest Discussion Points** — academic discussion questions
  - **Identify Research Gaps** — gaps, limitations, and future work
- Accept / Regenerate / Discard AI suggestions
- Auto-save every 30s; manual save via **⌘S**
- Connects to OpenAI, Anthropic, or Ollama (configured in Settings)

### 📊 Progress Views
- **In Progress** — list or Kanban board (drag-and-drop across statuses via dnd-kit)
- **Completed** — timeline with ratings, notes count, and word count
- **Drafts** — word count stats, sortable grid, min-words filter slider

### 🏷️ Tags Page
- Visual tag cloud with item counts
- Click a tag to see all tagged items in a grid
- Rename and delete tags (propagates to all items)
- Bulk remove tag from selected items

### 🔍 Command Palette (⌘K)
- Full-text search across titles, authors, notes, highlights, draft content, and tags
- Result groups: Items, Notes, Highlights, Tags
- Keyboard navigation (↑↓ Enter Escape)
- Highlight matching text inline

### ⌨️ Keyboard Shortcuts
| Shortcut | Action |
|---|---|
| `⌘K` / `Ctrl+K` | Open command palette |
| `⌘N` / `Ctrl+N` | Add new item |
| `⌘S` (in editor) | Save draft |
| `?` | Show shortcuts reference |
| `Escape` | Close any open modal |
| `G` → `L` | Go to Library |
| `G` → `D` | Go to Dashboard |
| `G` → `P` | Go to In Progress |
| `G` → `S` | Go to Settings |

### ⚙️ Settings
- **Appearance**: Light / Dark / System theme; 6 accent color swatches
- **Reading Defaults**: Default item type, default status, weekly reading goal
- **Data Management**: Export all data as JSON, import (merge or replace), storage usage display, full data clear with typed confirmation
- **AI & API Keys**: OpenAI, Anthropic, Ollama endpoint — stored locally with XOR obfuscation using a device fingerprint

### ♿ Accessibility
- Focus trapping in all modals (Tab / Shift+Tab cycle)
- `aria-live="polite"` on toast notifications
- `role="dialog"` and `aria-modal="true"` on all modals
- Skip-to-main-content link (keyboard visible)
- `aria-label` on all icon-only buttons

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + Vite |
| Styling | Tailwind CSS 3 |
| State | Zustand + `persist` middleware |
| Routing | React Router v7 |
| Rich text | TipTap (StarterKit, Placeholder, CharacterCount) |
| Drag & Drop | @dnd-kit/core + @dnd-kit/sortable |
| Icons | Lucide React |
| Dates | date-fns |
| HTML→Markdown | Turndown |
| IDs | uuid v4 |
| HTML sanitization | DOMPurify |

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9

### Installation

```bash
git clone https://github.com/your-username/scholia.git
cd scholia
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## 📁 Project Structure

```
src/
├── components/
│   ├── layout/
│   │   ├── AppShell.jsx          # Top navigation bar + layout wrapper
│   │   ├── CommandPalette.jsx    # Global ⌘K search overlay
│   │   ├── ToastContainer.jsx    # Notification toasts (aria-live)
│   │   ├── ShortcutsModal.jsx    # Keyboard shortcuts cheat sheet
│   │   ├── EmptyState.jsx        # Reusable empty-state component
│   │   ├── SkeletonCard.jsx      # Loading skeleton for item cards
│   │   └── ConfirmPopover.jsx    # Inline deletion confirmation
│   ├── reading/
│   │   ├── AddEditItemModal.jsx  # Add/Edit item form (arXiv + DOI import)
│   │   ├── ItemCard.jsx          # Library grid card
│   │   ├── NotesPanel.jsx        # Notes tab in item detail
│   │   ├── HighlightsPanel.jsx   # Highlights tab in item detail
│   │   └── DraftPanel.jsx        # TipTap draft editor + AI Assist
│   └── ThemeToggle.jsx
├── hooks/
│   ├── useKeyboardShortcuts.js   # Global shortcut registration
│   ├── useFocusTrap.js           # Modal focus trapping (a11y)
│   ├── useDebounce.js            # Input debouncing
│   └── useAIAssist.js            # AI prompt builders + API integration
├── pages/
│   ├── Home.jsx                  # Dashboard
│   ├── LibraryPage.jsx           # Full library with filters
│   ├── ItemDetailPage.jsx        # Item detail (Notes / Highlights / Draft tabs)
│   ├── InProgressPage.jsx        # List + Kanban board
│   ├── CompletedPage.jsx         # Completed items timeline
│   ├── DraftsPage.jsx            # All drafts overview
│   ├── TagsPage.jsx              # Tag browser
│   └── SettingsPage.jsx          # App settings
└── store/
    ├── useReadingStore.js        # Main data store (items, filters, settings)
    ├── useToastStore.js          # Toast notification store
    └── useThemeStore.js          # Theme persistence
```

---

## 🤖 AI Assist Setup

Scholia ships with a **mock AI** that returns placeholder responses. To connect a real LLM:

### OpenAI
1. Go to **Settings → AI & API Keys**
2. Paste your `sk-...` OpenAI API key
3. In `src/hooks/useAIAssist.js`, uncomment the OpenAI fetch block inside `callMockLLM`

### Anthropic
Same process — use your `sk-ant-...` key and uncomment the Anthropic block.

### Ollama (local models)
1. Install [Ollama](https://ollama.com) and pull a model: `ollama pull llama3`
2. Set the endpoint in Settings (default: `http://localhost:11434`)
3. Uncomment the Ollama fetch block in `useAIAssist.js`

> **Security note:** API keys are XOR-obfuscated using a device fingerprint before localStorage storage. They never leave your browser.

---

## 📥 Importing Papers

In the **Add Item** modal, paste any of these into the import field:

| Input | Example |
|---|---|
| arXiv abstract URL | `https://arxiv.org/abs/1706.03762` |
| arXiv PDF URL | `https://arxiv.org/pdf/2301.07041v2` |
| Bare arXiv ID | `2301.07041` |
| CrossRef DOI | `10.1038/nature12373` |

Fields populated automatically: **title**, **authors**, **year**, **source**, **URL**, and **type**.

---

## 💾 Data & Backup

All data is stored in your browser's **localStorage** under the key `reading-store`.

- **Export**: Settings → Data Management → Export all data as JSON
- **Import**: Settings → Data Management → Choose JSON file (merge or replace mode)
- **Clear**: Settings → Data Management → Clear all data (type `DELETE` to confirm)

---

## 🧑‍💻 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Commit your changes: `git commit -m 'feat: add my feature'`
4. Push: `git push origin feat/my-feature`
5. Open a Pull Request

---

## 📄 License

MIT © 2024 — Feel free to use, modify, and distribute.

---

<p align="center">
  Built with ❤️ using React, Zustand, TipTap, and Tailwind CSS
</p>

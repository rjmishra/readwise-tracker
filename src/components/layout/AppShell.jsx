import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen, LayoutDashboard, Library, CheckCircle, FileText,
  Tag, Settings, Plus, Search, Menu, X, Keyboard
} from 'lucide-react';
import useReadingStore from '../../store/useReadingStore';
import ThemeToggle from '../ThemeToggle';
import AddEditItemModal from '../reading/AddEditItemModal';
import ShortcutsModal from './ShortcutsModal';
import useKeyboardShortcuts from '../../hooks/useKeyboardShortcuts';

const APP_NAME = 'Scholia';
const APP_TAGLINE = 'Research Tracker';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/library', label: 'Library', icon: Library },
  { to: '/in-progress', label: 'In Progress', icon: BookOpen },
  { to: '/completed', label: 'Completed', icon: CheckCircle },
  { to: '/drafts', label: 'Drafts', icon: FileText },
  { to: '/tags', label: 'Tags', icon: Tag },
];

const AppShell = ({ children }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { filter, setFilter, items } = useReadingStore();
  const inProgressCount = items.filter(i => i.status === 'in-progress').length;

  // Keyboard shortcuts
  useKeyboardShortcuts([
    { key: 'n', meta: true, handler: () => setModalOpen(true) },
    { key: '?', handler: () => setShortcutsOpen(p => !p) },
    { key: 'Escape', handler: () => { setModalOpen(false); setShortcutsOpen(false); setMobileMenuOpen(false); }, allowInEditor: true },
    { sequenceStart: 'g' },
    { sequence: 'g+l', handler: () => navigate('/library') },
    { sequence: 'g+d', handler: () => navigate('/') },
    { sequence: 'g+p', handler: () => navigate('/in-progress') },
    { sequence: 'g+s', handler: () => navigate('/settings') },
  ]);

  const handleSearch = (val) => {
    setSearchQuery(val);
    setFilter({ ...filter, search: val });
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-950">
      {/* Skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[200] focus:px-4 focus:py-2 focus:bg-violet-600 focus:text-white focus:rounded-lg focus:shadow-lg focus:outline-none"
      >
        Skip to main content
      </a>

      {/* ── Top Bar ──────────────────────────────────────────────────────────── */}
      <header className="h-14 shrink-0 bg-slate-950 border-b border-slate-800 flex items-center px-4 gap-4 z-40">
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-2 shrink-0 group">
          <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center shadow-lg shadow-violet-500/20 group-hover:bg-violet-500 group-hover:scale-105 transition-all duration-300">
            <BookOpen className="w-4 h-4 text-white" aria-hidden="true" />
          </div>
          <div className="hidden sm:block leading-none">
            <span className="text-white font-bold text-lg tracking-tight block">{APP_NAME}</span>
            <span className="text-slate-500 text-[10px] block leading-tight font-medium uppercase tracking-wider">{APP_TAGLINE}</span>
          </div>
        </NavLink>

        {/* ── Desktop Nav ── */}
        <nav className="hidden md:flex items-center gap-0.5 ml-2" aria-label="Main navigation">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'text-white bg-slate-800'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                  {label === 'In Progress' && inProgressCount > 0 && (
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      isActive ? 'bg-violet-600 text-white' : 'bg-slate-700 text-violet-400'
                    }`}>
                      {inProgressCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* ── Search ── */}
        <div className="flex-1 max-w-lg hidden md:block">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 group-focus-within:text-violet-400 transition-colors" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Search your library..."
              aria-label="Search library"
              className="w-full pl-9 pr-4 py-1.5 bg-slate-900 border border-slate-800 rounded-full text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-600/40 focus:border-violet-500/50 transition-all"
            />
          </div>
        </div>

        <div className="flex-1 md:hidden" />

        {/* ── Right Actions ── */}
        <div className="flex items-center gap-1.5 shrink-0">
          <ThemeToggle compact />

          <button
            onClick={() => setShortcutsOpen(true)}
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
            className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <Keyboard className="w-4 h-4" aria-hidden="true" />
          </button>

          <NavLink
            to="/settings"
            aria-label="Settings"
            className={({ isActive }) =>
              `p-2 rounded-lg transition-colors ${
                isActive ? 'text-violet-400 bg-slate-800' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`
            }
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
          </NavLink>

          <button
            onClick={() => setModalOpen(true)}
            aria-label="Add new item (⌘N)"
            className="flex items-center gap-1.5 px-4 py-1.5 bg-violet-600 text-white rounded-full hover:bg-violet-500 hover:scale-105 active:scale-95 transition-all text-sm font-semibold shadow-lg shadow-violet-900/20"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Add Item</span>
          </button>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(p => !p)}
            aria-label="Toggle menu"
            className="md:hidden p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* ── Mobile Dropdown Menu ── */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 px-4 py-3 z-30 shrink-0">
          {/* Mobile search */}
          <div className="relative mb-3">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Search library…"
              className="w-full pl-8 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
          </div>
          <nav className="grid grid-cols-3 gap-1.5" aria-label="Mobile navigation">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1 p-2 rounded-lg text-xs font-medium transition-colors ${
                    isActive ? 'bg-slate-800 text-violet-400' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`
                }
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}

      {/* ── Main Content ── */}
      <main id="main-content" className="flex-1 min-h-0 overflow-auto" tabIndex={-1}>
        {children}
      </main>

      {/* Modals */}
      <AddEditItemModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={() => setModalOpen(false)}
      />
      <ShortcutsModal
        isOpen={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
    </div>
  );
};

export default AppShell;
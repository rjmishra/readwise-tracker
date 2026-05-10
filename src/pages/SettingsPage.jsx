import React, { useState, useRef } from 'react';
import {
  Sun, Moon, Monitor, Palette, BookOpen, Database,
  Download, Upload, Trash2, Info, Key, Save, CheckCircle2
} from 'lucide-react';
import useReadingStore from '../store/useReadingStore';
import useThemeStore from '../store/useThemeStore';
import { toast } from '../store/useToastStore';
import { saveApiKey, loadApiKey } from '../hooks/useAIAssist';
import ConfirmPopover from '../components/layout/ConfirmPopover';

// --- Helpers ---
function getStorageUsage() {
  try {
    let total = 0;
    for (const key of Object.keys(localStorage)) {
      total += (localStorage.getItem(key) || '').length;
    }
    return (total / 1024).toFixed(1);
  } catch {
    return '?';
  }
}

const ACCENT_COLORS = [
  { name: 'Violet', value: '#7c3aed', cls: 'bg-violet-600' },
  { name: 'Blue',   value: '#2563eb', cls: 'bg-blue-600' },
  { name: 'Emerald',value: '#059669', cls: 'bg-emerald-600' },
  { name: 'Amber',  value: '#d97706', cls: 'bg-amber-500' },
  { name: 'Rose',   value: '#e11d48', cls: 'bg-rose-600' },
  { name: 'Slate',  value: '#475569', cls: 'bg-slate-600' },
];

// --- Section wrapper ---
const Section = ({ icon: Icon, title, children }) => (
  <section className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
    <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 dark:border-slate-700">
      <div className="p-2 bg-violet-100 dark:bg-violet-900/30 rounded-lg">
        <Icon className="w-4 h-4 text-violet-600 dark:text-violet-400" aria-hidden="true" />
      </div>
      <h2 className="font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
    </div>
    <div className="p-6 space-y-5">
      {children}
    </div>
  </section>
);

const Label = ({ children, htmlFor }) => (
  <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
    {children}
  </label>
);

// --- SettingsPage ---
const SettingsPage = () => {
  const {
    weeklyGoal, setWeeklyGoal,
    defaultItemType, setDefaultItemType,
    defaultStatus, setDefaultStatus,
    items, customTags,
    importItems, clearAllData,
  } = useReadingStore();

  const { theme, setTheme } = useThemeStore();

  // Accent color
  const [accentColor, setAccentColor] = useState(() => {
    return localStorage.getItem('accent-color') || '#7c3aed';
  });

  // API Keys
  const [apiKeys, setApiKeys] = useState({
    openai: loadApiKey('openai'),
    anthropic: loadApiKey('anthropic'),
    ollama: loadApiKey('ollama') || 'http://localhost:11434',
  });
  const [showKeys, setShowKeys] = useState({ openai: false, anthropic: false, ollama: true });

  // Import / Clear
  const [importMode, setImportMode] = useState('merge');
  const [clearConfirmText, setClearConfirmText] = useState('');
  const [clearStep, setClearStep] = useState(0);
  const fileInputRef = useRef(null);

  const handleAccentChange = (color) => {
    setAccentColor(color);
    document.documentElement.style.setProperty('--color-accent', color);
    localStorage.setItem('accent-color', color);
    toast.success('Accent color updated');
  };

  const handleExport = () => {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      items,
      customTags,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `readwise-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Data exported successfully');
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        if (!Array.isArray(parsed.items)) {
          toast.error('Invalid export file — missing items array');
          return;
        }
        importItems(parsed.items, importMode);
        toast.success(`Imported ${parsed.items.length} items (${importMode} mode)`);
      } catch {
        toast.error('Failed to parse JSON file');
      }
      // reset file input
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const handleClearData = () => {
    if (clearConfirmText !== 'DELETE') return;
    clearAllData();
    setClearStep(0);
    setClearConfirmText('');
    toast.success('All data cleared');
  };

  const handleSaveApiKeys = () => {
    saveApiKey('openai', apiKeys.openai);
    saveApiKey('anthropic', apiKeys.anthropic);
    saveApiKey('ollama', apiKeys.ollama);
    toast.success('API keys saved');
  };

  const storageKB = getStorageUsage();

  return (
    <div className="h-full overflow-y-auto">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-5 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Settings</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Manage preferences, data, and integrations</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">

        {/* ── Appearance ── */}
        <Section icon={Palette} title="Appearance">
          {/* Theme */}
          <div>
            <Label>Theme</Label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'light', label: 'Light', icon: Sun },
                { id: 'dark', label: 'Dark', icon: Moon },
                { id: 'system', label: 'System', icon: Monitor },
              ].map(({ id, label, icon: Icon }) => {
                const active = theme === id;
                return (
                  <button
                    key={id}
                    onClick={() => setTheme(id)}
                    aria-pressed={active}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                      active
                        ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300'
                        : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-500'
                    }`}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                    <span className="text-sm font-medium">{label}</span>
                    {active && <CheckCircle2 className="w-4 h-4 text-violet-600 dark:text-violet-400" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accent color */}
          <div>
            <Label>Accent Color</Label>
            <div className="flex gap-3 flex-wrap">
              {ACCENT_COLORS.map(({ name, value, cls }) => (
                <button
                  key={value}
                  title={name}
                  aria-label={`Set accent color to ${name}`}
                  aria-pressed={accentColor === value}
                  onClick={() => handleAccentChange(value)}
                  className={`w-9 h-9 rounded-full ${cls} transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 ${
                    accentColor === value ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' : ''
                  }`}
                />
              ))}
            </div>
          </div>
        </Section>

        {/* ── Reading Defaults ── */}
        <Section icon={BookOpen} title="Reading Defaults">
          <div>
            <Label htmlFor="default-type">Default Item Type</Label>
            <div className="flex gap-2" role="group" aria-label="Default item type">
              {['paper', 'article', 'book'].map(t => (
                <button
                  key={t}
                  id={`type-${t}`}
                  onClick={() => setDefaultItemType(t)}
                  aria-pressed={defaultItemType === t}
                  className={`flex-1 py-2 rounded-lg border text-sm font-medium capitalize transition-colors ${
                    defaultItemType === t
                      ? 'bg-violet-600 border-violet-600 text-white'
                      : 'border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="default-status">Default Status on Add</Label>
            <select
              id="default-status"
              value={defaultStatus}
              onChange={e => setDefaultStatus(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-500 focus:border-transparent text-sm"
            >
              <option value="to-read">To Read</option>
              <option value="in-progress">In Progress</option>
            </select>
          </div>

          <div>
            <Label htmlFor="weekly-goal">Weekly Reading Goal (items)</Label>
            <input
              id="weekly-goal"
              type="number"
              min={1}
              max={50}
              value={weeklyGoal}
              onChange={e => setWeeklyGoal(Number(e.target.value))}
              className="w-28 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-500 focus:border-transparent text-sm"
            />
          </div>
        </Section>

        {/* ── Data Management ── */}
        <Section icon={Database} title="Data Management">
          {/* Storage usage */}
          <div className="flex items-center justify-between py-2 px-4 bg-slate-50 dark:bg-slate-900/30 rounded-xl border border-slate-100 dark:border-slate-700">
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Storage Used</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{items.length} items · ~{storageKB} KB</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{storageKB}</p>
              <p className="text-xs text-slate-400">KB</p>
            </div>
          </div>

          {/* Export */}
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Export Data</p>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Export all data as JSON
            </button>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5">Downloads a full backup you can re-import later.</p>
          </div>

          {/* Import */}
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Import Data</p>
            <div className="flex items-center gap-3 mb-2">
              <label className="text-xs text-slate-600 dark:text-slate-400 font-medium">Mode:</label>
              {['merge', 'replace'].map(m => (
                <label key={m} className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                  <input
                    type="radio"
                    name="import-mode"
                    value={m}
                    checked={importMode === m}
                    onChange={() => setImportMode(m)}
                    className="text-violet-600 focus:ring-violet-500"
                  />
                  <span className="capitalize font-medium">{m}</span>
                </label>
              ))}
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors text-sm font-medium border border-slate-200 dark:border-slate-600"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              Choose JSON file to import
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="sr-only"
              aria-label="Import data file"
            />
          </div>

          {/* Clear All */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
            <p className="text-sm font-medium text-red-600 dark:text-red-400 mb-2">Danger Zone</p>
            {clearStep === 0 ? (
              <button
                onClick={() => setClearStep(1)}
                className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors text-sm font-medium"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                Clear all data
              </button>
            ) : (
              <div className="space-y-3 p-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-xl">
                <p className="text-sm font-semibold text-red-700 dark:text-red-400">
                  ⚠️ This will permanently delete all your items and tags. Type <code className="font-mono bg-red-100 dark:bg-red-900/30 px-1 rounded">DELETE</code> to confirm.
                </p>
                <input
                  type="text"
                  value={clearConfirmText}
                  onChange={e => setClearConfirmText(e.target.value)}
                  placeholder="Type DELETE"
                  aria-label="Type DELETE to confirm data deletion"
                  className="w-full px-3 py-2 border border-red-300 dark:border-red-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-red-500 text-sm font-mono"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleClearData}
                    disabled={clearConfirmText !== 'DELETE'}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium transition-colors"
                  >
                    Yes, delete everything
                  </button>
                  <button
                    onClick={() => { setClearStep(0); setClearConfirmText(''); }}
                    className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 text-sm font-medium transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </Section>

        {/* ── AI & API Keys ── */}
        <Section icon={Key} title="AI & API Keys">
          <p className="text-xs text-slate-500 dark:text-slate-400 -mt-2">
            Keys are obfuscated using a device fingerprint before being stored locally. They never leave your browser.
          </p>

          {[
            { id: 'openai', label: 'OpenAI API Key', placeholder: 'sk-...' },
            { id: 'anthropic', label: 'Anthropic API Key', placeholder: 'sk-ant-...' },
            { id: 'ollama', label: 'Ollama Endpoint URL', placeholder: 'http://localhost:11434' },
          ].map(({ id, label, placeholder }) => (
            <div key={id}>
              <Label htmlFor={`api-${id}`}>{label}</Label>
              <div className="flex gap-2">
                <input
                  id={`api-${id}`}
                  type={showKeys[id] ? 'text' : 'password'}
                  value={apiKeys[id]}
                  onChange={e => setApiKeys(prev => ({ ...prev, [id]: e.target.value }))}
                  placeholder={placeholder}
                  className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-500 focus:border-transparent text-sm font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowKeys(prev => ({ ...prev, [id]: !prev[id] }))}
                  aria-label={showKeys[id] ? `Hide ${label}` : `Show ${label}`}
                  className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                  {showKeys[id] ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
          ))}

          <button
            onClick={handleSaveApiKeys}
            className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors text-sm font-medium"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            Save API Keys
          </button>
        </Section>

        {/* ── About ── */}
        <Section icon={Info} title="About">
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-700 dark:text-slate-300">App Version</span>
              <span className="font-mono text-xs bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded">v1.0.0</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-700 dark:text-slate-300">GitHub</span>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-violet-600 dark:text-violet-400 hover:underline text-xs"
              >
                View source →
              </a>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-700">
              <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
                Built with <span className="font-medium text-slate-600 dark:text-slate-400">React 19</span>, <span className="font-medium text-slate-600 dark:text-slate-400">Vite</span>, <span className="font-medium text-slate-600 dark:text-slate-400">Zustand</span>, <span className="font-medium text-slate-600 dark:text-slate-400">Tailwind CSS</span>, <span className="font-medium text-slate-600 dark:text-slate-400">TipTap</span>, and <span className="font-medium text-slate-600 dark:text-slate-400">Lucide React</span>.
              </p>
            </div>
          </div>
        </Section>

      </div>
    </div>
  );
};

export default SettingsPage;

import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import useThemeStore from './store/useThemeStore';
import Home from './pages/Home';
import LibraryPage from './pages/LibraryPage';
import ItemDetailPage from './pages/ItemDetailPage';
import TagsPage from './pages/TagsPage';
import InProgressPage from './pages/InProgressPage';
import CompletedPage from './pages/CompletedPage';
import DraftsPage from './pages/DraftsPage';
import SettingsPage from './pages/SettingsPage';
import CommandPalette from './components/CommandPalette';
import ToastContainer from './components/layout/ToastContainer';

function App() {
  const { theme, setTheme } = useThemeStore();

  // Apply theme whenever it changes
  useEffect(() => {
    const applyTheme = (t) => {
      const resolved = t === 'system' 
        ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
        : t;
      
      if (resolved === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };

    applyTheme(theme);

    // Apply saved accent color if any
    const accent = localStorage.getItem('accent-color');
    if (accent) {
      document.documentElement.style.setProperty('--color-accent', accent);
    }
  }, [theme]);

  return (
    <BrowserRouter>
      <CommandPalette />
      <ToastContainer />
      <AppShell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/item/:id" element={<ItemDetailPage />} />
          <Route path="/in-progress" element={<InProgressPage />} />
          <Route path="/completed" element={<CompletedPage />} />
          <Route path="/drafts" element={<DraftsPage />} />
          <Route path="/tags" element={<TagsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}

export default App;
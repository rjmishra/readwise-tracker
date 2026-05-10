import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const getSystemTheme = () =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: 'light',
      setTheme: (newTheme) => {
        set({ theme: newTheme });
      },
      toggleTheme: () => {
        set((state) => ({ 
          theme: state.theme === 'light' ? 'dark' : 'light' 
        }));
      },
    }),
    { name: 'theme-store' }
  )
);

export default useThemeStore;
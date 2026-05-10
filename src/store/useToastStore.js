import { create } from 'zustand';

let toastId = 0;

const useToastStore = create((set) => ({
  toasts: [],
  
  addToast: (toast) => {
    const id = ++toastId;
    const newToast = { id, duration: 3000, ...toast };
    
    set((state) => ({
      toasts: [...state.toasts, newToast]
    }));
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id)
    }));
  }
}));

export const toast = {
  success: (message, options = {}) => useToastStore.getState().addToast({ type: 'success', message, ...options }),
  error: (message, options = {}) => useToastStore.getState().addToast({ type: 'error', message, ...options }),
  info: (message, options = {}) => useToastStore.getState().addToast({ type: 'info', message, ...options })
};

export default useToastStore;

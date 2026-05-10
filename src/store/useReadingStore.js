import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { toast } from './useToastStore';

// Sample data
const sampleItems = [
  {
    id: uuidv4(),
    type: 'paper',
    title: 'Attention Is All You Need',
    authors: ['Ashish Vaswani', 'Noam Shazeer', 'Niki Parmar'],
    source: 'NeurIPS',
    url: 'https://arxiv.org/abs/1706.03762',
    year: 2017,
    tags: ['AI', 'Transformers'],
    status: 'completed',
    progress: 100,
    totalPages: 15,
    currentPage: 15,
    priority: 'high',
    rating: 5,
    dateAdded: '2023-01-01T00:00:00.000Z',
    dateStarted: '2023-01-02T00:00:00.000Z',
    dateCompleted: '2023-01-15T00:00:00.000Z',
    notes: [
      {
        id: uuidv4(),
        content: '<p>This paper introduces the Transformer architecture.</p>',
        createdAt: '2023-01-10T00:00:00.000Z',
        updatedAt: '2023-01-10T00:00:00.000Z'
      }
    ],
    draft: {
      content: '<p>Draft notes on the paper...</p>',
      updatedAt: '2023-01-12T00:00:00.000Z',
      wordCount: 50
    },
    highlights: [
      {
        id: uuidv4(),
        text: 'The Transformer allows for significantly more parallelization.',
        page: 5,
        note: 'Key advantage',
        createdAt: '2023-01-05T00:00:00.000Z'
      }
    ]
  },
  {
    id: uuidv4(),
    type: 'paper',
    title: 'BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding',
    authors: ['Jacob Devlin', 'Ming-Wei Chang', 'Kenton Lee', 'Kristina Toutanova'],
    source: 'NAACL',
    url: 'https://arxiv.org/abs/1810.04805',
    year: 2019,
    tags: ['NLP', 'Transformers'],
    status: 'in-progress',
    progress: 60,
    totalPages: 20,
    currentPage: 12,
    priority: 'high',
    rating: null,
    dateAdded: '2023-02-01T00:00:00.000Z',
    dateStarted: '2023-02-02T00:00:00.000Z',
    dateCompleted: null,
    notes: [],
    draft: {
      content: '',
      updatedAt: null,
      wordCount: 0
    },
    highlights: []
  },
  {
    id: uuidv4(),
    type: 'book',
    title: 'Deep Learning',
    authors: ['Ian Goodfellow', 'Yoshua Bengio', 'Aaron Courville'],
    source: 'MIT Press',
    url: 'https://www.deeplearningbook.org/',
    year: 2016,
    tags: ['Deep Learning', 'AI'],
    status: 'to-read',
    progress: 0,
    totalPages: 800,
    currentPage: 0,
    priority: 'medium',
    rating: null,
    dateAdded: '2023-03-01T00:00:00.000Z',
    dateStarted: null,
    dateCompleted: null,
    notes: [],
    draft: {
      content: '',
      updatedAt: null,
      wordCount: 0
    },
    highlights: []
  }
];

const useReadingStore = create(
  persist(
    (set, get) => ({
  _hasHydrated: false,
  setHasHydrated: (state) => set({ _hasHydrated: state }),
  items: sampleItems,
  customTags: [],
  filter: { status: null, type: null, tag: null, priority: null, search: '' },
  sortBy: 'dateAdded',
  weeklyGoal: 3,
  lastActiveDate: null,
  streak: 0,
  // Settings
  defaultItemType: 'paper',
  defaultStatus: 'to-read',

  addItem: (itemData) => {
    set((state) => ({
      items: [...state.items, {
        ...itemData,
        id: uuidv4(),
        dateAdded: new Date().toISOString(),
        notes: itemData.notes || [],
        draft: itemData.draft || { content: '', updatedAt: null, wordCount: 0 },
        highlights: itemData.highlights || []
      }]
    }));
    toast.success('Item added to library');
  },

  // Supports both: updateItem(id, partialFields) and updateItem(fullItemObject)
  updateItem: (idOrItem, partial) => {
    const id = typeof idOrItem === 'string' ? idOrItem : idOrItem?.id;
    const fields = typeof idOrItem === 'string' ? partial : idOrItem;
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, ...fields } : item
      )
    }));
  },

  deleteItem: (id) => {
    const item = get().items.find(i => i.id === id);
    if (item) {
      set((state) => ({
        items: state.items.filter((i) => i.id !== id)
      }));
      toast.success('Item deleted', {
        duration: 5000,
        action: { label: 'Undo', onClick: () => get().restoreItem(item) }
      });
    }
  },

  restoreItem: (item) =>
    set((state) => ({
      items: [...state.items, item]
    })),

  updateProgress: (id, currentPage) =>
    set((state) => ({
      items: state.items.map((item) => {
        if (item.id === id) {
          const progress = Math.round((currentPage / item.totalPages) * 100);
          return {
            ...item,
            currentPage,
            progress,
            status: progress === 100 ? 'completed' : item.status,
            dateCompleted: progress === 100 ? new Date().toISOString() : item.dateCompleted,
            lastActiveDate: new Date().toISOString()
          };
        }
        return item;
      })
    })),

  addNote: (itemId, noteContent) => {
    set((state) => ({
      items: state.items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              notes: [...item.notes, {
                id: uuidv4(),
                content: noteContent,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              }],
              lastActiveDate: new Date().toISOString()
            }
          : item
      )
    }));
    toast.success('Note saved');
  },

  updateNote: (itemId, noteId, content) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              notes: item.notes.map((note) =>
                note.id === noteId
                  ? { ...note, content, updatedAt: new Date().toISOString() }
                  : note
              )
            }
          : item
      )
    })),

  deleteNote: (itemId, noteId) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === itemId
          ? { ...item, notes: item.notes.filter((note) => note.id !== noteId) }
          : item
      )
    })),

  saveDraft: (itemId, htmlContent, wordCount) => {
    set((state) => ({
      items: state.items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              draft: {
                content: htmlContent,
                updatedAt: new Date().toISOString(),
                wordCount
              }
            }
          : item
      )
    }));
    toast.success('Draft saved');
  },

  addHighlight: (itemId, highlightData) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              highlights: [...item.highlights, {
                id: uuidv4(),
                ...highlightData,
                createdAt: new Date().toISOString()
              }]
            }
          : item
      )
    })),

  updateHighlight: (itemId, highlightId, highlightData) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              highlights: item.highlights.map((h) =>
                h.id === highlightId
                  ? { ...h, ...highlightData, updatedAt: new Date().toISOString() }
                  : h
              )
            }
          : item
      )
    })),

  deleteHighlight: (itemId, highlightId) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === itemId
          ? { ...item, highlights: item.highlights.filter((h) => h.id !== highlightId) }
          : item
      )
    })),

  createTag: (tag) =>
    set((state) => ({
      customTags: [...new Set([...state.customTags, tag])]
    })),

  renameTag: (oldTag, newTag) =>
    set((state) => ({
      customTags: state.customTags.map(t => t === oldTag ? newTag : t),
      items: state.items.map((item) => ({
        ...item,
        tags: item.tags.map(t => t === oldTag ? newTag : t)
      }))
    })),

  deleteTag: (tagToDelete) =>
    set((state) => ({
      customTags: state.customTags.filter(t => t !== tagToDelete),
      items: state.items.map((item) => ({
        ...item,
        tags: item.tags.filter(t => t !== tagToDelete)
      }))
    })),

  removeTagFromItems: (tagToRemove, itemIds) =>
    set((state) => ({
      items: state.items.map((item) =>
        itemIds.includes(item.id)
          ? { ...item, tags: item.tags.filter(t => t !== tagToRemove) }
          : item
      )
    })),

  setFilter: (filter) =>
    set((state) => ({
      filter
    })),

  setSortBy: (sortBy) =>
    set((state) => ({
      sortBy
    })),

  setWeeklyGoal: (goal) =>
    set(() => ({ weeklyGoal: goal })),

  setDefaultItemType: (type) =>
    set(() => ({ defaultItemType: type })),

  setDefaultStatus: (status) =>
    set(() => ({ defaultStatus: status })),

  importItems: (importedItems, mode = 'merge') =>
    set((state) => {
      if (mode === 'replace') {
        return { items: importedItems };
      }
      // merge: add only items with new IDs
      const existingIds = new Set(state.items.map(i => i.id));
      const newItems = importedItems.filter(i => !existingIds.has(i.id));
      return { items: [...state.items, ...newItems] };
    }),

  clearAllData: () =>
    set(() => ({ items: [], customTags: [] })),
  }),
  { 
    name: 'reading-store',
    onRehydrateStorage: () => (state) => {
      if (state) {
        state.setHasHydrated(true);
      }
    }
  }
)
);
export default useReadingStore;
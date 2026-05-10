import React, { useState, useMemo } from 'react';
import { Tag, Search, Plus, Edit2, Trash2, X } from 'lucide-react';
import useReadingStore from '../store/useReadingStore';
import ItemCard from '../components/reading/ItemCard';

const TagsPage = () => {
  const { 
    items, 
    customTags, 
    createTag, 
    renameTag, 
    deleteTag, 
    removeTagFromItems 
  } = useReadingStore();

  const [selectedTag, setSelectedTag] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  
  const [isManaging, setIsManaging] = useState(false);
  const [editingTag, setEditingTag] = useState(null);
  const [editTagInput, setEditTagInput] = useState('');

  const [selectedItemIds, setSelectedItemIds] = useState(new Set());

  // Derive unique tags and counts
  const tagData = useMemo(() => {
    const itemTags = items.flatMap(item => item.tags || []);
    const allUniqueTags = [...new Set([...(customTags || []), ...itemTags])];
    
    return allUniqueTags.map(tag => {
      const count = items.filter(item => (item.tags || []).includes(tag)).length;
      return { tag, count };
    }).sort((a, b) => a.tag.localeCompare(b.tag));
  }, [items, customTags]);

  const filteredTags = useMemo(() => {
    if (!searchQuery.trim()) return tagData;
    return tagData.filter(t => t.tag.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [tagData, searchQuery]);

  // Determine items for selected tag
  const itemsForSelectedTag = useMemo(() => {
    if (!selectedTag) return [];
    return items.filter(item => (item.tags || []).includes(selectedTag));
  }, [items, selectedTag]);

  // Set initial selected tag if none selected
  React.useEffect(() => {
    if (!selectedTag && tagData.length > 0) {
      setSelectedTag(tagData[0].tag);
    }
  }, [tagData, selectedTag]);

  // Reset selected items when changing tag
  React.useEffect(() => {
    setSelectedItemIds(new Set());
  }, [selectedTag]);

  const handleCreateTag = (e) => {
    e.preventDefault();
    const tag = newTagInput.trim();
    if (tag && !tagData.some(t => t.tag === tag)) {
      createTag(tag);
      setSelectedTag(tag);
    }
    setNewTagInput('');
    setIsCreating(false);
  };

  const handleRenameTag = (e) => {
    e.preventDefault();
    const newName = editTagInput.trim();
    if (newName && newName !== editingTag && !tagData.some(t => t.tag === newName)) {
      renameTag(editingTag, newName);
      if (selectedTag === editingTag) {
        setSelectedTag(newName);
      }
    }
    setEditingTag(null);
    setEditTagInput('');
  };

  const handleDeleteTag = (tag) => {
    if (window.confirm(`Are you sure you want to delete the tag "${tag}"? It will be removed from all items.`)) {
      deleteTag(tag);
      if (selectedTag === tag) {
        setSelectedTag(tagData.filter(t => t.tag !== tag)[0]?.tag || null);
      }
    }
  };

  const handleToggleSelectItem = (id) => {
    const newSet = new Set(selectedItemIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedItemIds(newSet);
  };

  const handleBulkRemoveTag = () => {
    if (selectedItemIds.size > 0 && selectedTag) {
      if (window.confirm(`Remove tag "${selectedTag}" from ${selectedItemIds.size} items?`)) {
        removeTagFromItems(selectedTag, Array.from(selectedItemIds));
        setSelectedItemIds(new Set());
      }
    }
  };

  return (
    <div className="flex h-full bg-white dark:bg-slate-800 overflow-hidden">
      {/* Left Sidebar - Tag List */}
      <div className="w-80 border-r border-slate-200 dark:border-slate-700 flex flex-col bg-slate-50 dark:bg-slate-800/50">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Tags</h2>
            <button
              onClick={() => setIsCreating(!isCreating)}
              className="p-1.5 text-violet-600 hover:bg-violet-100 dark:hover:bg-violet-900/30 rounded-lg transition-colors"
              title="New Tag"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-violet-500"
            />
          </div>

          {isCreating && (
            <form onSubmit={handleCreateTag} className="flex gap-2">
              <input
                type="text"
                autoFocus
                placeholder="Tag name"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                className="flex-1 px-3 py-1.5 text-sm border border-violet-300 dark:border-violet-600 rounded-lg focus:ring-2 focus:ring-violet-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={!newTagInput.trim()}
                className="px-3 py-1.5 bg-violet-600 text-white rounded-lg text-sm font-medium disabled:opacity-50"
              >
                Add
              </button>
            </form>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {filteredTags.map(({ tag, count }) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                selectedTag === tag
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <Tag className="w-4 h-4 opacity-70 flex-shrink-0" />
                <span className="truncate font-medium">{tag}</span>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                selectedTag === tag 
                  ? 'bg-violet-500 text-white' 
                  : 'bg-slate-200 dark:bg-slate-600 text-slate-600 dark:text-slate-400'
              }`}>
                {count}
              </span>
            </button>
          ))}
          {filteredTags.length === 0 && (
            <div className="text-center py-8 text-sm text-slate-500">
              No tags found.
            </div>
          )}
        </div>

        {/* Manage Tags Section */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setIsManaging(!isManaging)}
            className="w-full py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            {isManaging ? 'Done Managing' : 'Manage Tags'}
          </button>
          
          {isManaging && selectedTag && (
            <div className="mt-3 p-3 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-600 space-y-3 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Manage "{selectedTag}"
              </p>
              
              {editingTag === selectedTag ? (
                <form onSubmit={handleRenameTag} className="flex gap-2">
                  <input
                    type="text"
                    autoFocus
                    value={editTagInput}
                    onChange={(e) => setEditTagInput(e.target.value)}
                    className="flex-1 px-2 py-1 text-sm border border-blue-300 rounded focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 dark:text-white"
                  />
                  <button type="submit" className="p-1 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded">
                    Save
                  </button>
                  <button type="button" onClick={() => setEditingTag(null)} className="p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded">
                    <X className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditingTag(selectedTag);
                      setEditTagInput(selectedTag);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 py-1.5 text-sm bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 rounded"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Rename
                  </button>
                  <button
                    onClick={() => handleDeleteTag(selectedTag)}
                    className="flex-1 flex items-center justify-center gap-2 py-1.5 text-sm bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Main Area - Items Grid */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-white dark:bg-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-violet-100 dark:bg-violet-900/30 rounded-lg">
              <Tag className="w-5 h-5 text-violet-600 dark:text-violet-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {selectedTag || 'No tag selected'}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {itemsForSelectedTag.length} item{itemsForSelectedTag.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>

          {selectedItemIds.size > 0 && (
            <div className="flex items-center gap-4 bg-violet-50 dark:bg-violet-900/20 px-4 py-2 rounded-lg border border-violet-100 dark:border-violet-800">
              <span className="text-sm font-medium text-violet-800 dark:text-violet-300">
                {selectedItemIds.size} selected
              </span>
              <button
                onClick={handleBulkRemoveTag}
                className="px-3 py-1.5 bg-white dark:bg-slate-800 text-red-600 text-sm font-medium rounded border border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-900/20 shadow-sm"
              >
                Remove tag from selected
              </button>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-900/20">
          {!selectedTag ? (
             <div className="h-full flex flex-col items-center justify-center text-slate-400">
               <Tag className="w-16 h-16 mb-4 opacity-20" />
               <p>Select a tag to view items</p>
             </div>
          ) : itemsForSelectedTag.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto">
              <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
                <Tag className="w-10 h-10 text-slate-300 dark:text-slate-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">
                No items tagged with "{selectedTag}"
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                You can assign this tag to items from their detail page or edit modal.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {itemsForSelectedTag.map(item => (
                <ItemCard 
                  key={item.id} 
                  item={item} 
                  selectable={true}
                  selected={selectedItemIds.has(item.id)}
                  onToggleSelect={handleToggleSelectItem}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TagsPage;

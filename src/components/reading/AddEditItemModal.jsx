import React, { useState, useEffect } from 'react';
import { ExternalLink, X, Loader2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import useReadingStore from '../../store/useReadingStore';
import useFocusTrap from '../../hooks/useFocusTrap';

const AddEditItemModal = ({ isOpen, onClose, item, onSave }) => {
  const { addItem, updateItem, items } = useReadingStore();
  const modalRef = useFocusTrap(isOpen);

  const isEdit = !!item;

  const initialForm = {
    title: item?.title || '',
    type: item?.type || 'paper',
    status: item?.status || 'to-read',
    source: item?.source || '',
    year: item?.year || '',
    url: item?.url || '',
    totalPages: item?.totalPages || '',
    priority: item?.priority || 'medium',
    doiUrl: '',
  };

  const [form, setForm] = useState(initialForm);
  const [authors, setAuthors] = useState(item?.authors || []);
  const [tags, setTags] = useState(item?.tags || []);
  const [authorInput, setAuthorInput] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const allTags = [...new Set(items.flatMap(i => i.tags))];

  useEffect(() => {
    if (isOpen) {
      setForm(initialForm);
      setAuthors(item?.authors || []);
      setTags(item?.tags || []);
      setAuthorInput('');
      setTagInput('');
      setError('');
    }
  }, [isOpen, item]);

  const handleImport = async () => {
    if (!form.doiUrl.trim()) return;
    setLoading(true);
    setError('');

    try {
      let responseData;
      const rawInput = form.doiUrl.trim();

      if (rawInput.toLowerCase().includes('arxiv.org') || /^\d{4}\.\d{4,5}/.test(rawInput)) {
        // ── arXiv import ──────────────────────────────────────────────────────
        // Handle all URL formats:
        //   https://arxiv.org/abs/2301.07041
        //   https://arxiv.org/pdf/2301.07041v2
        //   2301.07041  (bare ID)
        let arxivId = rawInput;
        const urlMatch = rawInput.match(/arxiv\.org\/(?:abs|pdf|html)\/([^\s/?#]+)/i);
        if (urlMatch) arxivId = urlMatch[1];
        arxivId = arxivId.replace(/v\d+$/i, '').trim();

        const response = await fetch(
          `https://export.arxiv.org/api/query?id_list=${arxivId}`
        );
        if (!response.ok) throw new Error(`arXiv API returned status ${response.status}`);
        const xmlText = await response.text();

        // The Atom feed has one <entry> block per paper
        const entryMatch = xmlText.match(/<entry>([\s\S]*?)<\/entry>/);
        if (!entryMatch) {
          throw new Error('No paper found for this arXiv ID. Please double-check it.');
        }
        const entry = entryMatch[1];

        // Title (strip whitespace/newlines that Atom feeds sometimes include)
        const titleM = entry.match(/<title[^>]*>([\s\S]*?)<\/title>/);
        const title = titleM ? titleM[1].replace(/\s+/g, ' ').trim() : '';

        // Authors
        const authorBlocks = entry.match(/<author[^>]*>[\s\S]*?<\/author>/g) || [];
        const extractedAuthors = authorBlocks
          .map(b => { const m = b.match(/<name>([\s\S]*?)<\/name>/); return m ? m[1].trim() : ''; })
          .filter(Boolean);

        // Year from <published>
        const yearM = entry.match(/<published>(\d{4})/);
        const year = yearM ? yearM[1] : '';

        if (!title) throw new Error('Could not parse title from arXiv. The ID may be invalid.');

        responseData = {
          title,
          authors: extractedAuthors,
          year,
          source: 'arXiv',
          url: `https://arxiv.org/abs/${arxivId}`,
          type: 'paper',
        };
      } else {
        // ── CrossRef DOI import ───────────────────────────────────────────────
        const response = await fetch(
          `https://api.crossref.org/works/${encodeURIComponent(rawInput)}`
        );
        if (!response.ok) throw new Error(`CrossRef returned status ${response.status}`);
        const data = await response.json();
        if (!data.message) throw new Error('Invalid DOI – no data returned.');

        responseData = {
          title: data.message.title?.[0] || '',
          authors: data.message.author?.map(a =>
            `${a.given || ''} ${a.family || ''}`.trim()
          ) || [],
          year: data.message.published?.['date-parts']?.[0]?.[0]?.toString() || '',
          source:
            data.message['container-title']?.[0] || data.message.publisher || '',
          url: data.message.URL || '',
        };
      }

      setForm(prev => ({
        ...prev,
        title: responseData.title || prev.title,
        source: responseData.source || prev.source,
        year: responseData.year || prev.year,
        url: responseData.url || prev.url,
        ...(responseData.type ? { type: responseData.type } : {}),
      }));
      setAuthors(responseData.authors);
    } catch (err) {
      console.error('Import error:', err);
      setError(err.message || 'Failed to import. Check the DOI/arXiv URL and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!form.title.trim()) { setError('Title is required'); return; }

    const newItem = {
      ...form,
      authors,
      tags,
      id: item?.id || uuidv4(),
      dateAdded: item?.dateAdded || new Date().toISOString(),
      progress: item?.progress || 0,
      notes: item?.notes || [],
      draft: item?.draft || { content: '', updatedAt: null, wordCount: 0 },
      highlights: item?.highlights || [],
    };

    if (isEdit) {
      updateItem(newItem);
    } else {
      addItem(newItem);
    }

    onSave?.(newItem);
    onClose();
  };

  const handleAuthorKeyDown = (e) => {
    if (e.key === 'Enter' && authorInput.trim()) {
      e.preventDefault();
      setAuthors(prev => [...prev, authorInput.trim()]);
      setAuthorInput('');
    }
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      setTags(prev => [...prev, tagInput.trim()]);
      setTagInput('');
    }
  };

  if (!isOpen) return null;

  const inputCls = 'w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-500 focus:border-transparent text-sm transition-shadow';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700 sticky top-0 bg-white dark:bg-slate-800 z-10 rounded-t-2xl">
          <h2 id="modal-title" className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {isEdit ? 'Edit Item' : 'Add New Item'}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-slate-500 dark:text-slate-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Import from DOI / arXiv */}
          {!isEdit && (
            <div className="p-4 bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800 rounded-xl">
              <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 mb-2">
                Auto-import from arXiv or DOI
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.doiUrl}
                  onChange={e => setForm(prev => ({ ...prev, doiUrl: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && handleImport()}
                  placeholder="e.g. https://arxiv.org/abs/2301.07041 or 10.1000/xyz"
                  className={inputCls + ' flex-1'}
                />
                <button
                  onClick={handleImport}
                  disabled={loading || !form.doiUrl.trim()}
                  className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm font-semibold transition-colors shrink-0"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {loading ? 'Importing…' : 'Import'}
                </button>
              </div>
              {error && (
                <p className="mt-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">
                  {error}
                </p>
              )}
            </div>
          )}

          <form onSubmit={e => { e.preventDefault(); handleSave(); }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Title */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
                className={inputCls}
                placeholder="Item title"
                required
              />
            </div>

            {/* Type */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Type</label>
              <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-700 rounded-lg">
                {['paper', 'article', 'book'].map(t => (
                  <label
                    key={t}
                    className={`flex-1 text-center text-xs font-semibold py-1.5 rounded-md cursor-pointer transition-all capitalize ${
                      form.type === t
                        ? 'bg-white dark:bg-slate-600 text-violet-700 dark:text-violet-300 shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <input
                      type="radio" name="type" value={t}
                      checked={form.type === t}
                      onChange={e => setForm(prev => ({ ...prev, type: e.target.value }))}
                      className="sr-only"
                    />
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </label>
                ))}
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status</label>
              <select
                value={form.status}
                onChange={e => setForm(prev => ({ ...prev, status: e.target.value }))}
                className={inputCls}
              >
                <option value="to-read">To Read</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="on-hold">On Hold</option>
              </select>
            </div>

            {/* Authors */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Authors</label>
              {authors.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {authors.map((author, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-violet-100 dark:bg-violet-900/30 text-violet-800 dark:text-violet-200">
                      {author}
                      <button type="button" onClick={() => setAuthors(a => a.filter((_, i) => i !== idx))} className="hover:text-violet-900 ml-0.5">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <input
                type="text" value={authorInput}
                onChange={e => setAuthorInput(e.target.value)}
                onKeyDown={handleAuthorKeyDown}
                placeholder="Type name and press Enter"
                className={inputCls}
              />
            </div>

            {/* Source */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Source / Journal</label>
              <input type="text" value={form.source}
                onChange={e => setForm(prev => ({ ...prev, source: e.target.value }))}
                className={inputCls} placeholder="Nature, arXiv, O'Reilly…" />
            </div>

            {/* Year */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Year</label>
              <input type="number" value={form.year}
                onChange={e => setForm(prev => ({ ...prev, year: e.target.value }))}
                className={inputCls} placeholder="2024" />
            </div>

            {/* URL */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">URL</label>
              <div className="flex gap-2">
                <input type="url" value={form.url}
                  onChange={e => setForm(prev => ({ ...prev, url: e.target.value }))}
                  className={inputCls + ' flex-1'} placeholder="https://…" />
                {form.url && (
                  <button type="button" onClick={() => window.open(form.url, '_blank')}
                    aria-label="Open URL" title="Open URL"
                    className="px-3 py-2 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
                    <ExternalLink className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Tags */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Tags</label>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {tags.map((tag, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-200">
                      {tag}
                      <button type="button" onClick={() => setTags(t => t.filter((_, i) => i !== idx))} className="hover:text-emerald-900 ml-0.5">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <input type="text" value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="Type tag and press Enter"
                list="existing-tags-list"
                className={inputCls}
              />
              <datalist id="existing-tags-list">
                {allTags.map(tag => <option key={tag} value={tag} />)}
              </datalist>
            </div>

            {/* Total Pages + Priority */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Total Pages</label>
              <input type="number" value={form.totalPages}
                onChange={e => setForm(prev => ({ ...prev, totalPages: e.target.value }))}
                className={inputCls} placeholder="e.g. 350" />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Priority</label>
              <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-700 rounded-lg">
                {['low', 'medium', 'high'].map(p => (
                  <label key={p}
                    className={`flex-1 text-center text-xs font-semibold py-1.5 rounded-md cursor-pointer transition-all capitalize ${
                      form.priority === p
                        ? p === 'high' ? 'bg-red-500 text-white shadow-sm'
                          : p === 'medium' ? 'bg-amber-500 text-white shadow-sm'
                          : 'bg-slate-500 text-white shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <input type="radio" name="priority" value={p}
                      checked={form.priority === p}
                      onChange={e => setForm(prev => ({ ...prev, priority: e.target.value }))}
                      className="sr-only"
                    />
                    {p}
                  </label>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="md:col-span-2 flex justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-700 mt-2">
              <button type="button" onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={!form.title.trim()}
                className="px-5 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold transition-colors">
                {isEdit ? 'Update Item' : 'Add Item'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddEditItemModal;
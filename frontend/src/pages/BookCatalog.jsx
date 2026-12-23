import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { bookApi } from '../api/bookApi';
import { reservationApi } from '../api/reservationApi';
import { useDebounce } from '../hooks/useDebounce';
import { useAuth } from '../context/AuthContext';
import { Search, Grid3X3, List, BookOpen, Download, Bookmark } from 'lucide-react';
import { CATEGORIES } from '../utils/constants';

function AvailabilityBadge({ book }) {
  const ok = book.availableCopies > 0;
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
      ok ? 'bg-sage-500/10 text-sage-400 border-sage-500/20'
         : 'bg-crimson-500/10 text-crimson-400 border-crimson-500/20'
    }`}>
      {ok ? `${book.availableCopies} avail.` : 'Unavailable'}
    </span>
  );
}

function ActionButton({ book, user, onAction }) {
  const available = book.availableCopies > 0;
  const canIssue  = ['ADMIN','LIBRARIAN'].includes(user?.role);
  if (book.isDigital) return (
    <button onClick={() => onAction('download', book)} className="flex items-center gap-1 text-xs text-sage-400 hover:text-sage-300 transition-colors">
      <Download size={13}/> Download
    </button>
  );
  if (available && canIssue) return (
    <button onClick={() => onAction('issue', book)} className="text-xs bg-gold-500/15 text-gold-400 border border-gold-500/20 px-2.5 py-1 rounded-lg hover:bg-gold-500/25 transition-colors">
      Issue
    </button>
  );
  if (!available) return (
    <button onClick={() => onAction('reserve', book)} className="flex items-center gap-1 text-xs text-muted-fg hover:text-parchment-100 transition-colors">
      <Bookmark size={12}/> Reserve
    </button>
  );
  return null;
}

function BookCard({ book, viewMode, onAction }) {
  const { user } = useAuth();
  if (viewMode === 'list') return (
    <div className="flex items-center gap-4 px-5 py-3.5 hover:bg-ink-700/30 transition-colors border-b border-ink-700/60 last:border-0">
      <div className="w-10 h-14 rounded bg-gradient-to-br from-ink-700 to-ink-600 border border-ink-600 shrink-0 flex items-center justify-center">
        <BookOpen size={14} className="text-muted-fg"/>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm text-parchment-100 truncate">{book.title}</p>
        <p className="text-xs text-muted-fg">{book.author} · {book.category}</p>
        <p className="text-xs text-muted-fg/60 font-mono mt-0.5">ISBN: {book.isbn}</p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <AvailabilityBadge book={book}/>
        <ActionButton book={book} user={user} onAction={onAction}/>
      </div>
    </div>
  );
  return (
    <div className="group bg-ink-800 border border-ink-700 rounded-xl overflow-hidden hover:border-ink-600 hover:shadow-card-hover transition-all duration-200">
      <div className="aspect-[3/4] bg-gradient-to-br from-ink-700 via-ink-700 to-ink-600 relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <BookOpen size={32} className="text-ink-500"/>
        </div>
        <div className="absolute top-2.5 left-2.5">
          <span className="text-[10px] font-medium bg-ink-950/80 text-muted-fg px-2 py-0.5 rounded-full border border-ink-700/60">
            {book.category}
          </span>
        </div>
        {book.isDigital && (
          <div className="absolute top-2.5 right-2.5">
            <span className="text-[10px] font-medium bg-sage-500/20 text-sage-400 px-2 py-0.5 rounded-full border border-sage-500/20">E-Book</span>
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-medium text-sm text-parchment-100 leading-snug line-clamp-2 mb-1">{book.title}</h3>
        <p className="text-xs text-muted-fg mb-3">{book.author}</p>
        <div className="flex items-center justify-between">
          <AvailabilityBadge book={book}/>
          <ActionButton book={book} user={user} onAction={onAction}/>
        </div>
      </div>
    </div>
  );
}

export default function BookCatalog() {
  const [search,   setSearch]   = useState('');
  const [category, setCategory] = useState('All');
  const [viewMode, setViewMode] = useState('grid');
  const [page,     setPage]     = useState(0);
  const debouncedSearch = useDebounce(search, 350);

  const { data, isLoading } = useQuery({
    queryKey: ['books', debouncedSearch, category, page],
    queryFn:  () => bookApi.search({ q: debouncedSearch, category: category === 'All' ? '' : category, page, size: 20 }),
    keepPreviousData: true,
  });

  const books = data?.data?.content ?? [];
  const total = data?.data?.totalElements ?? 0;

  const handleAction = useCallback(async (action, book) => {
    if (action === 'reserve') {
      try { await reservationApi.reserve({ bookId: book.bookId ?? book.id }); alert('Reserved successfully!'); }
      catch (e) { alert(e.message); }
    }
  }, []);

  const gridClass = 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4';
  const listClass = 'bg-ink-800 border border-ink-700 rounded-xl overflow-hidden';

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-parchment-50">Book Catalog</h1>
          <p className="text-muted-fg text-sm mt-1">{total.toLocaleString()} books available</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-fg"/>
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(0); }}
            placeholder="Search by title, author, ISBN…"
            className="w-full pl-10 pr-4 py-2.5 bg-ink-800 border border-ink-700 rounded-lg text-sm
              text-parchment-100 placeholder:text-ink-600 focus:outline-none focus:border-gold-500/50
              focus:ring-2 focus:ring-gold-500/20 transition-all"/>
        </div>
        <select value={category} onChange={e => { setCategory(e.target.value); setPage(0); }}
          className="px-3 py-2.5 bg-ink-800 border border-ink-700 rounded-lg text-sm text-parchment-100 focus:outline-none focus:border-gold-500/50">
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <div className="flex bg-ink-800 border border-ink-700 rounded-lg p-0.5">
          {[['grid', Grid3X3], ['list', List]].map(([mode, Icon]) => (
            <button key={mode} onClick={() => setViewMode(mode)}
              className={`flex items-center justify-center w-9 h-9 rounded-md transition-colors ${
                viewMode === mode ? 'bg-ink-700 text-parchment-100' : 'text-muted-fg hover:text-parchment-100'
              }`}><Icon size={15}/></button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className={viewMode === 'grid' ? gridClass : listClass}>
          {[...Array(10)].map((_,i) => viewMode === 'grid'
            ? <div key={i} className="bg-ink-800 border border-ink-700 rounded-xl overflow-hidden animate-pulse">
                <div className="aspect-[3/4] bg-ink-700"/>
                <div className="p-4 space-y-2"><div className="h-4 bg-ink-700 rounded w-3/4"/><div className="h-3 bg-ink-700 rounded w-1/2"/></div>
              </div>
            : <div key={i} className="flex items-center gap-4 px-5 py-4 border-b border-ink-700/60 animate-pulse">
                <div className="w-10 h-14 bg-ink-700 rounded shrink-0"/>
                <div className="flex-1 space-y-2"><div className="h-4 bg-ink-700 rounded w-2/3"/><div className="h-3 bg-ink-700 rounded w-1/3"/></div>
              </div>
          )}
        </div>
      ) : books.length === 0 ? (
        <div className="py-20 text-center">
          <BookOpen size={40} className="text-ink-600 mx-auto mb-3"/>
          <p className="text-parchment-100 font-medium">No books found</p>
          <p className="text-muted-fg text-sm mt-1">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className={viewMode === 'grid' ? gridClass : listClass}>
          {books.map(book => <BookCard key={book.id ?? book.bookId} book={book} viewMode={viewMode} onAction={handleAction}/>)}
        </div>
      )}

      {total > 20 && (
        <div className="flex justify-center gap-2 pt-2">
          <button onClick={() => setPage(p => Math.max(0,p-1))} disabled={page===0}
            className="px-4 py-2 text-sm bg-ink-800 border border-ink-700 rounded-lg text-muted-fg hover:text-parchment-100 disabled:opacity-40 transition-colors">← Previous</button>
          <span className="px-4 py-2 text-sm text-muted-fg">Page {page+1} of {Math.ceil(total/20)}</span>
          <button onClick={() => setPage(p => p+1)} disabled={(page+1)*20>=total}
            className="px-4 py-2 text-sm bg-ink-800 border border-ink-700 rounded-lg text-muted-fg hover:text-parchment-100 disabled:opacity-40 transition-colors">Next →</button>
        </div>
      )}
    </div>
  );
}

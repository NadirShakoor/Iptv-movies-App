import { useState, useEffect, useMemo, useRef } from 'react';
import { Search, Play, FolderClosed, Filter, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, X } from 'lucide-react';

export default function ContentGrid({ items = [], categories = [], onSelectStream }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  
  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 24; // Standard grid divisor for clean rows on 2, 3, 4, 6 columns layout
  
  const gridContainerRef = useRef(null);

  // Debounce Search logic
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1); // Reset to page 1 on new search
    }, 250);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Reset page when category changes
  const handleCategoryChange = (catId) => {
    setSelectedCategoryId(catId);
    setCurrentPage(1);
    if (gridContainerRef.current) {
      gridContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Clear Search Handler
  const handleClearSearch = () => {
    setSearchTerm('');
    setDebouncedSearch('');
    setCurrentPage(1);
  };

  // 1. Filtered Logic
  const filteredMovies = useMemo(() => {
    let result = items;

    if (selectedCategoryId !== 'all') {
      result = result.filter(item => String(item.category_id) === String(selectedCategoryId));
    }

    if (debouncedSearch.trim()) {
      const query = debouncedSearch.toLowerCase();
      result = result.filter(item => {
        const name = item.name || '';
        return name.toLowerCase().includes(query);
      });
    }

    return result;
  }, [items, selectedCategoryId, debouncedSearch]);

  // 2. Pagination Calculations
  const totalItems = filteredMovies.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;

  // Safe boundary check for current page
  const activePage = Math.min(currentPage, totalPages);

  const paginatedMovies = useMemo(() => {
    const startIndex = (activePage - 1) * itemsPerPage;
    return filteredMovies.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredMovies, activePage, itemsPerPage]);

  const handlePageChange = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
      if (gridContainerRef.current) {
        gridContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  // Helper to generate dynamic page numbers (With smart ellipsis logic)
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      let start = Math.max(1, activePage - 2);
      let end = Math.min(totalPages, activePage + 2);

      if (activePage <= 3) {
        start = 1;
        end = 5;
      } else if (activePage >= totalPages - 2) {
        start = totalPages - 4;
        end = totalPages;
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }
    return pages;
  };

  // Helper to get rating colors dynamically
  const getRatingBadgeClass = (rating) => {
    const val = parseFloat(rating);
    if (isNaN(val)) return 'bg-slate-800 text-slate-400';
    if (val >= 7.5) return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    if (val >= 5.0) return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
    return 'bg-red-500/10 text-red-400 border border-red-500/20';
  };

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden bg-slate-950 text-slate-100">
      
      {/* 1. Dynamic Search Header */}
      <div className="p-4 md:p-6 border-b border-slate-900 bg-slate-950/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-500/10 rounded-xl hidden sm:block">
            <span className="text-xl">🎬</span>
          </div>
          <div>
            <h2 className="text-sm md:text-base font-black text-white tracking-wide flex items-center gap-2">
              Movie Collection
              <span className="text-[10px] bg-slate-900 text-slate-400 px-2 py-0.5 rounded-full font-mono font-bold">
                {totalItems}
              </span>
            </h2>
            <p className="text-[10px] text-slate-500">Fast movie directory navigator</p>
          </div>
        </div>
        
        {/* Interactive Search Input Group */}
        <div className="relative w-full sm:w-80">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
            <Search className="w-3.5 h-3.5" />
          </span>
          <input 
            type="text" 
            placeholder="Search movies, titles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/40 border border-slate-900 rounded-xl pl-9 pr-10 py-2.5 sm:py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
          {searchTerm && (
            <button 
              onClick={handleClearSearch}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-white transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Horizontal Quick Categories for Mobile View Only (< md breakpoint) */}
      <div className="md:hidden flex items-center gap-2 px-4 py-3 bg-slate-950 border-b border-slate-900 overflow-x-auto no-scrollbar shrink-0">
        <div className="flex items-center gap-1 text-slate-500 shrink-0 mr-1">
          <Filter className="w-3 h-3" />
          <span className="text-[9px] font-black uppercase tracking-wider">Genres:</span>
        </div>
        <button
          onClick={() => handleCategoryChange('all')}
          className={`px-3 py-1.5 rounded-full text-[10px] font-extrabold whitespace-nowrap transition-all ${
            selectedCategoryId === 'all'
              ? 'bg-emerald-500 text-slate-950 font-black'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          All Movies ({items.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.category_id}
            onClick={() => handleCategoryChange(cat.category_id)}
            className={`px-3 py-1.5 rounded-full text-[10px] font-bold whitespace-nowrap transition-all ${
              String(selectedCategoryId) === String(cat.category_id)
                ? 'bg-emerald-500 text-slate-950 font-black'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat.category_name}
          </button>
        ))}
      </div>

      {/* Main Layout Area */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        
        {/* 3. Genre Sidebar (Hidden on mobile, visible from tablet up) */}
        <div className="hidden md:flex w-56 bg-slate-950 border-r border-slate-900 flex-col overflow-y-auto shrink-0">
          <div className="p-4 border-b border-slate-900 flex items-center gap-2 shrink-0">
            <FolderClosed className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Genres</span>
          </div>

          <div className="p-2.5 space-y-1">
            <button
              onClick={() => handleCategoryChange('all')}
              className={`w-full text-left px-3 py-2 rounded-lg text-[11px] font-black transition-all truncate block ${
                selectedCategoryId === 'all'
                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
              }`}
            >
              🍿 All Movies ({items.length})
            </button>

            {categories.map((cat) => (
              <button
                key={cat.category_id}
                onClick={() => handleCategoryChange(cat.category_id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-[11px] font-bold transition-all truncate block ${
                  String(selectedCategoryId) === String(cat.category_id)
                    ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
                }`}
                title={cat.category_name}
              >
                🎥 {cat.category_name}
              </button>
            ))}
          </div>
        </div>

        {/* 4. Optimized Grid & Pagination Container */}
        <div 
          ref={gridContainerRef}
          className="flex-1 overflow-y-auto p-3 sm:p-5 md:p-6 bg-slate-950/20 select-none flex flex-col justify-between"
        >
          {filteredMovies.length === 0 ? (
            <div className="my-auto min-h-[300px] flex flex-col justify-center items-center text-slate-600 gap-2">
              <div className="p-4 bg-slate-900/40 border border-slate-900 rounded-full animate-pulse">
                <Search className="w-6 h-6 text-slate-500" />
              </div>
              <p className="text-xs font-bold text-slate-400">No matching movies found</p>
              <p className="text-[10px] text-slate-600">Try checking spelling or choosing another genre.</p>
            </div>
          ) : (
            <div className="flex-grow flex flex-col justify-between">
              {/* Grid Section */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 md:gap-4 auto-rows-max">
                {paginatedMovies.map((item, idx) => {
                  const title = item.name || "Movie";
                  const coverUrl = item.stream_icon || item.cover;

                  return (
                    <div 
                      key={item.stream_id || idx}
                      onClick={() => onSelectStream(item)}
                      className="group bg-slate-900/20 hover:bg-slate-900/40 border border-slate-900/40 hover:border-slate-800 rounded-xl overflow-hidden cursor-pointer transition-all duration-300 flex flex-col h-full"
                    >
                      <div className="aspect-[3/4.2] overflow-hidden bg-slate-950 relative shrink-0">
                        <img 
                          src={coverUrl || "https://placehold.co/150x210?text=NO+POSTER"} 
                          alt="" 
                          loading="lazy"
                          className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105 group-hover:blur-[1px]"
                          onError={(e) => { 
                            e.target.onerror = null; 
                            e.target.src = "https://placehold.co/150x210?text=CINEMA"; 
                          }}
                        />

                        {/* Play Hover Overlay */}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
                          <div className="p-3 bg-emerald-500 text-slate-950 rounded-full transform scale-90 group-hover:scale-100 transition-all duration-300 shadow-xl shadow-emerald-500/20">
                            <Play className="w-4 h-4 fill-slate-950" />
                          </div>
                        </div>
                      </div>

                      {/* Metadata Section */}
                      <div className="p-2.5 flex-grow flex flex-col justify-between gap-1.5 bg-slate-900/10 border-t border-slate-900/50">
                        <span className="text-[11px] font-bold text-slate-300 block truncate group-hover:text-emerald-400 transition-colors">
                          {title}
                        </span>
                        
                        <div className="flex items-center justify-between gap-2 mt-auto">
                          <span className={`text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-md ${getRatingBadgeClass(item.rating)}`}>
                            IMDb: {item.rating ? parseFloat(item.rating).toFixed(1) : 'N/A'}
                          </span>
                          
                          {item.year && (
                            <span className="text-[9px] text-slate-500 font-bold font-mono">
                              {item.year}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 5. Perfect Responsive Pagination Footer */}
              <div className="mt-8 pt-4 border-t border-slate-900/60 flex flex-col md:flex-row items-center justify-between gap-4 shrink-0 bg-slate-950/20">
                {/* Results Count Info */}
                <div className="text-[11px] text-slate-500 font-medium order-2 md:order-1">
                  Showing <span className="text-slate-300 font-bold">{(activePage - 1) * itemsPerPage + 1}</span> to{" "}
                  <span className="text-slate-300 font-bold">
                    {Math.min(activePage * itemsPerPage, totalItems)}
                  </span>{" "}
                  of <span className="text-emerald-500 font-bold">{totalItems}</span> movies
                </div>

                {/* Page Navigation Controls */}
                <div className="flex items-center gap-1 sm:gap-1.5 order-1 md:order-2">
                  {/* First Page */}
                  <button
                    onClick={() => handlePageChange(1)}
                    disabled={activePage === 1}
                    className="p-2 rounded-lg bg-slate-900/60 border border-slate-900 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-all"
                  >
                    <ChevronsLeft className="w-3.5 h-3.5" />
                  </button>

                  {/* Previous Page */}
                  <button
                    onClick={() => handlePageChange(activePage - 1)}
                    disabled={activePage === 1}
                    className="p-2 rounded-lg bg-slate-900/60 border border-slate-900 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-all"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>

                  {/* Left Ellipsis indicator */}
                  {totalPages > 5 && activePage > 3 && (
                    <span className="px-2 text-xs text-slate-600 font-bold">...</span>
                  )}

                  {/* Active Numbers Buttons */}
                  {getPageNumbers().map((pageNum) => (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`min-w-[28px] h-[28px] sm:min-w-[32px] sm:h-[32px] px-1.5 text-[10px] sm:text-xs font-black rounded-lg border transition-all ${
                        activePage === pageNum
                          ? "bg-emerald-500 text-slate-950 border-emerald-500 shadow-lg shadow-emerald-500/10"
                          : "bg-slate-900/40 border-slate-900 text-slate-400 hover:text-white hover:border-slate-800"
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  {/* Right Ellipsis indicator */}
                  {totalPages > 5 && activePage < totalPages - 2 && (
                    <span className="px-2 text-xs text-slate-600 font-bold">...</span>
                  )}

                  {/* Next Page */}
                  <button
                    onClick={() => handlePageChange(activePage + 1)}
                    disabled={activePage === totalPages}
                    className="p-2 rounded-lg bg-slate-900/60 border border-slate-900 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-all"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  {/* Last Page */}
                  <button
                    onClick={() => handlePageChange(totalPages)}
                    disabled={activePage === totalPages}
                    className="p-2 rounded-lg bg-slate-900/60 border border-slate-900 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-all"
                  >
                    <ChevronsRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
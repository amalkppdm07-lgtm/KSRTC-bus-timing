
import React, { useState } from 'react';
import { BusType, Filters } from '../types';

interface BusSearchProps {
  onSearch: (from: string, to: string) => void;
  isLoading: boolean;
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
}

const BusSearch: React.FC<BusSearchProps> = ({ onSearch, isLoading, filters, onFiltersChange }) => {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (from && to) {
      onSearch(from, to);
    }
  };

  const toggleType = (type: BusType) => {
    const newTypes = filters.busTypes.includes(type) 
      ? filters.busTypes.filter(t => t !== type) 
      : [...filters.busTypes, type];
    
    onFiltersChange({ ...filters, busTypes: newTypes });
  };

  const handleTimeRangeChange = (range: Filters['timeRange']) => {
    onFiltersChange({ ...filters, timeRange: range });
  };

  const handlePriceChange = (price: number) => {
    onFiltersChange({ ...filters, maxPrice: price });
  };

  const activeFilterCount = (filters.busTypes.length > 0 ? 1 : 0) + 
                             (filters.timeRange !== 'all' ? 1 : 0) + 
                             (filters.maxPrice < 1000 ? 1 : 0);

  return (
    <div className="bg-zinc-900 p-6 rounded-3xl shadow-2xl -mt-10 mx-auto max-w-5xl relative z-10 border border-zinc-800 transition-all duration-500">
      <form onSubmit={handleSubmit} className="space-y-6" role="search" aria-label="Bus schedule search">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <label htmlFor="from-input" className="text-[10px] font-black text-zinc-500 uppercase ml-1 tracking-widest mb-1.5 block">From</label>
            <div className="relative group">
               <input
                id="from-input"
                type="text"
                placeholder="Starting Stop"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                autoComplete="off"
                className="w-full px-5 py-4 bg-zinc-950 border border-zinc-800 rounded-2xl text-zinc-200 placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-800 group-focus-within:text-red-500 transition-colors" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-center md:pt-6">
             <button 
               type="button"
               onClick={() => { const temp = from; setFrom(to); setTo(temp); }}
               aria-label="Swap source and destination"
               className="p-3 rounded-full hover:bg-zinc-800 transition-all active:rotate-180 duration-500 text-zinc-600 hover:text-white border border-zinc-800 hover:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-red-600"
             >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
               </svg>
             </button>
          </div>

          <div className="flex-1 relative">
            <label htmlFor="to-input" className="text-[10px] font-black text-zinc-500 uppercase ml-1 tracking-widest mb-1.5 block">To</label>
            <div className="relative group">
              <input
                id="to-input"
                type="text"
                placeholder="Destination Stop"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                autoComplete="off"
                className="w-full px-5 py-4 bg-zinc-950 border border-zinc-800 rounded-2xl text-zinc-200 placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-800 group-focus-within:text-red-500 transition-colors" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          </div>

          <div className="flex items-end md:pb-0.5">
            <button
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              className={`w-full md:w-auto px-10 py-4 bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-[0.15em] text-xs rounded-2xl shadow-xl shadow-red-900/20 transition-all flex items-center justify-center active-scale focus:outline-none focus:ring-2 focus:ring-white ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                'Find Buses'
              )}
            </button>
          </div>
        </div>

        {/* Filter Toggle */}
        <div className="pt-2 border-t border-zinc-800/50 flex items-center justify-between">
          <button 
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            aria-expanded={showFilters}
            aria-controls="advanced-filters"
            className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors focus:outline-none focus:ring-2 focus:ring-red-600 rounded-lg p-1 ${showFilters || activeFilterCount > 0 ? 'text-red-500' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform duration-300 ${showFilters ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
            {showFilters ? 'Hide Advanced Filters' : `Show Advanced Filters ${activeFilterCount > 0 ? `(${activeFilterCount})` : ''}`}
          </button>
          
          {activeFilterCount > 0 && (
            <button 
              type="button"
              onClick={() => onFiltersChange({ busTypes: [], timeRange: 'all', maxPrice: 1000 })}
              className="text-[10px] font-black text-zinc-600 hover:text-red-500 uppercase tracking-widest transition-colors focus:outline-none focus:ring-2 focus:ring-red-600 rounded-lg p-1"
            >
              Reset All
            </button>
          )}
        </div>

        {/* Expandable Filters */}
        {showFilters && (
          <div id="advanced-filters" className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4 animate-in fade-in slide-in-from-top-4 duration-500" role="group" aria-label="Advanced filtering options">
            {/* Bus Types */}
            <div>
              <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-3 block" id="bus-type-label">Bus Type</span>
              <div className="flex flex-wrap gap-2" role="group" aria-labelledby="bus-type-label">
                {Object.values(BusType).map(type => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleType(type)}
                    aria-pressed={filters.busTypes.includes(type)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-tight border transition-all focus:outline-none focus:ring-2 focus:ring-white ${filters.busTypes.includes(type) ? 'bg-red-600 border-red-600 text-white shadow-lg shadow-red-900/20' : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-600'}`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Range */}
            <div>
              <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-3 block" id="travel-time-label">Travel Time</span>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-labelledby="travel-time-label">
                {[
                  { id: 'all', label: 'Anytime' },
                  { id: 'morning', label: 'Morning (0-12)' },
                  { id: 'afternoon', label: 'Afternoon (12-16)' },
                  { id: 'evening', label: 'Evening (16-20)' },
                  { id: 'night', label: 'Night (20-0)' },
                ].map(range => (
                  <button
                    key={range.id}
                    type="button"
                    role="radio"
                    aria-checked={filters.timeRange === range.id}
                    onClick={() => handleTimeRangeChange(range.id as any)}
                    className={`px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-tight border transition-all text-left focus:outline-none focus:ring-2 focus:ring-white ${filters.timeRange === range.id ? 'bg-zinc-100 border-white text-black' : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-600'}`}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <label htmlFor="price-range" className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Max Fare</label>
                <span className="text-xs font-black text-zinc-200" aria-live="polite">₹{filters.maxPrice}</span>
              </div>
              <div className="relative pt-1">
                <input 
                  id="price-range"
                  type="range" 
                  min="100" 
                  max="1000" 
                  step="50"
                  value={filters.maxPrice}
                  onChange={(e) => handlePriceChange(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-600 focus:outline-none focus:ring-2 focus:ring-red-600"
                />
                <div className="flex justify-between mt-2 text-[8px] font-bold text-zinc-600 uppercase tracking-widest" aria-hidden="true">
                  <span>₹100</span>
                  <span>₹1000</span>
                </div>
              </div>
              <p className="text-[9px] text-zinc-500 mt-4 italic font-medium leading-tight">Results will update instantly as you change filters.</p>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default BusSearch;

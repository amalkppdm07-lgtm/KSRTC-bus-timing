
import React, { useEffect, useRef } from 'react';
import { Bus } from '../types';

interface LiveTrackerProps {
  bus: Bus;
  onClose: () => void;
}

const LiveTracker: React.FC<LiveTrackerProps> = ({ bus, onClose }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Focus close button on mount
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      
      // Simple focus trap: prevent tabbing out of modal
      if (e.key === 'Tab' && modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const firstElement = focusableElements[0] as HTMLElement;
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement.focus();
            e.preventDefault();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    // Prevent scrolling of background
    document.body.style.overflow = 'hidden';
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-50 flex items-center justify-center p-4" role="presentation" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div 
        ref={modalRef}
        className="bg-zinc-900 w-full max-w-2xl max-h-[90vh] rounded-[2.5rem] overflow-hidden shadow-2xl border border-zinc-800 animate-in fade-in zoom-in duration-300 flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tracker-title"
        aria-describedby="tracker-description"
      >
        {/* Header */}
        <div className="bg-zinc-950 p-6 text-zinc-100 flex justify-between items-center border-b border-zinc-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-red-900/40" aria-hidden="true">
              <span className="text-white font-black text-xl leading-none">K</span>
            </div>
            <div>
              <h2 id="tracker-title" className="text-xl font-black uppercase tracking-tighter">Live Tracking: {bus.routeNumber}</h2>
              <p id="tracker-description" className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.2em]">{bus.source} → {bus.destination}</p>
            </div>
          </div>
          <button 
            ref={closeButtonRef}
            onClick={onClose} 
            className="p-2 hover:bg-zinc-800 rounded-full transition-colors text-zinc-400 active-scale focus:outline-none focus:ring-2 focus:ring-red-600"
            aria-label="Close tracking view"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content Area - Scrollable */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {/* Visual Map/Progress */}
          <div className="relative h-48 bg-zinc-950 rounded-3xl mb-8 overflow-hidden border border-zinc-800/50 shadow-inner" role="img" aria-label="Visual progress bar showing current bus location on the route">
             <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
             
             {/* Path line */}
             <div className="absolute top-1/2 left-10 right-10 h-1 bg-zinc-900 -translate-y-1/2 rounded-full"></div>
             
             {/* Progress line */}
             <div className="absolute top-1/2 left-10 h-1 bg-red-600 -translate-y-1/2 transition-all duration-1000 shadow-[0_0_15px_rgba(220,38,38,0.8)] rounded-full" style={{ width: '48%' }}></div>

             {/* Bus Icon */}
             <div className="absolute top-1/2 left-[48%] -translate-y-1/2 -translate-x-1/2 z-10">
                <div className="bg-red-600 text-white p-2.5 rounded-xl shadow-[0_0_30px_rgba(220,38,38,0.6)] animate-bounce border-2 border-red-500">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </div>
             </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
             {[
               { label: 'Next Stop', value: bus.stops.find(s => !s.isReached)?.name || 'Destination', color: 'text-zinc-200' },
               { label: 'Expected', value: bus.stops.find(s => !s.isReached)?.time || bus.expectedArrivalTime, color: 'text-green-500' },
               { label: 'Delay', value: bus.delayMinutes > 0 ? `+${bus.delayMinutes} min` : 'None', color: bus.delayMinutes > 0 ? 'text-orange-500' : 'text-green-500' },
               { label: 'Current Speed', value: '48 km/h', color: 'text-zinc-200' }
             ].map((stat, idx) => (
               <div key={idx} className="bg-zinc-950/50 p-4 rounded-2xl border border-zinc-800/50">
                 <span className="text-[10px] text-zinc-600 block uppercase font-black tracking-widest mb-1">{stat.label}</span>
                 <span className={`text-sm font-black uppercase ${stat.color}`}>{stat.value}</span>
               </div>
             ))}
          </div>

          {/* Full Detailed Schedule Timeline */}
          <div className="space-y-0 relative pl-4">
            <h3 className="text-xs font-black text-zinc-500 uppercase tracking-[0.2em] mb-6">Full Station Timings</h3>
            
            {/* Timeline backbone */}
            <div className="absolute left-[21px] top-12 bottom-4 w-[2px] bg-zinc-800 rounded-full" aria-hidden="true"></div>

            <div className="space-y-6">
              {/* Departure */}
              <div className="flex items-center gap-6 group">
                <div className="w-4 h-4 rounded-full bg-red-600 ring-4 ring-red-900/20 z-10 shrink-0" aria-hidden="true"></div>
                <div className="flex-1 flex justify-between items-center py-1">
                  <div>
                    <span className="text-zinc-200 font-black text-sm uppercase">{bus.source}</span>
                    <span className="text-[10px] text-zinc-600 block uppercase tracking-widest">Origin Station</span>
                  </div>
                  <div className="text-right">
                    <span className="text-zinc-200 font-black text-sm">{bus.expectedDepartureTime}</span>
                    <span className="text-[10px] text-green-500 block font-bold" role="status">DEPARTED</span>
                  </div>
                </div>
              </div>

              {/* Intermediate Stops */}
              {bus.stops.map((stop, idx) => (
                <div key={idx} className="flex items-center gap-6 group">
                  <div className={`w-3 h-3 rounded-full border-2 border-zinc-950 z-10 shrink-0 ${stop.isReached ? 'bg-zinc-500' : 'bg-zinc-700 animate-pulse'}`} aria-hidden="true"></div>
                  <div className="flex-1 flex justify-between items-center py-1 border-b border-zinc-800/30 group-last:border-0">
                    <span className={`text-sm font-bold uppercase ${stop.isReached ? 'text-zinc-600' : 'text-zinc-300'}`}>{stop.name}</span>
                    <div className="text-right">
                      <span className={`text-sm font-black ${stop.isReached ? 'text-zinc-600 line-through' : 'text-zinc-400'}`}>{stop.time}</span>
                      {stop.isReached && <span className="sr-only"> (Reached)</span>}
                    </div>
                  </div>
                </div>
              ))}

              {/* Arrival */}
              <div className="flex items-center gap-6 group">
                <div className="w-4 h-4 rounded-full border-4 border-zinc-900 bg-red-600 z-10 shrink-0" aria-hidden="true"></div>
                <div className="flex-1 flex justify-between items-center py-1">
                  <div>
                    <span className="text-zinc-200 font-black text-sm uppercase">{bus.destination}</span>
                    <span className="text-[10px] text-zinc-600 block uppercase tracking-widest">Destination Station</span>
                  </div>
                  <div className="text-right">
                    <span className="text-white font-black text-lg">{bus.expectedArrivalTime}</span>
                    <span className="text-[10px] text-zinc-500 block uppercase tracking-widest">Est. Arrival</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-zinc-950 border-t border-zinc-800 text-center">
           <p className="text-[10px] text-zinc-600 font-black uppercase tracking-[0.3em]" aria-live="polite">Live Feed Active • Updated 5s ago</p>
        </div>
      </div>
    </div>
  );
};

export default LiveTracker;


import React from 'react';

interface RouteInsightsProps {
  summary: string;
  links: { title?: string; uri?: string }[];
}

const RouteInsights: React.FC<RouteInsightsProps> = ({ summary, links }) => {
  return (
    <section 
      className="bg-indigo-600/10 border border-indigo-500/30 rounded-[2.5rem] overflow-hidden shadow-2xl animate-in slide-in-from-top-6 duration-700"
      aria-labelledby="insights-title"
    >
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg transform -rotate-3" aria-hidden="true">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h2 id="insights-title" className="text-xl font-black text-white uppercase tracking-tighter">Live Travel Intelligence</h2>
              <p className="text-[10px] text-indigo-400 font-black uppercase tracking-[0.2em]">Real-time Route Analysis</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2" role="status" aria-label="Tracking system is active">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" aria-hidden="true"></span>
            <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">System Active</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="w-1 h-auto bg-indigo-600/50 rounded-full" aria-hidden="true"></div>
              <p className="text-zinc-300 text-sm leading-relaxed font-medium italic whitespace-pre-wrap">
                {summary}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-indigo-950/50 border border-indigo-800/50 rounded-xl" role="status">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
              <span className="text-[10px] font-black text-indigo-300 uppercase">Traffic: Monitored</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-indigo-950/50 border border-indigo-800/50 rounded-xl" role="status">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
              </svg>
              <span className="text-[10px] font-black text-indigo-300 uppercase">Weather: Tracked</span>
            </div>
          </div>
        </div>
      </div>

      {links.length > 0 && (
        <div className="bg-indigo-950/30 border-t border-indigo-500/20 px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">Grounding Sources (Google Maps)</span>
            <div className="flex flex-wrap gap-3">
              {links.map((link, idx) => (
                <a 
                  key={idx} 
                  href={link.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[10px] font-bold text-indigo-400 hover:text-white transition-colors flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-600 rounded p-1"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" />
                  </svg>
                  {link.title || "View Map Details"}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default RouteInsights;

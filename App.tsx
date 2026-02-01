
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Bus, Filters, BusType } from './types';
import { fetchBusSchedules, getIntelligentAlerts, generateBusImage, getRouteLiveSummary, RouteSummaryResponse } from './services/geminiService';
import BusSearch from './components/BusSearch';
import BusCard from './components/BusCard';
import LiveTracker from './components/LiveTracker';
import RouteInsights from './components/RouteInsights';

const App: React.FC = () => {
  const [allBuses, setAllBuses] = useState<Bus[]>([]);
  const [filteredBuses, setFilteredBuses] = useState<Bus[]>([]);
  const [alerts, setAlerts] = useState<string>("");
  const [routeInsight, setRouteInsight] = useState<RouteSummaryResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [heroImage, setHeroImage] = useState<string | null>(null);
  const [trackingBus, setTrackingBus] = useState<Bus | null>(null);
  const [searchInitiated, setSearchInitiated] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);

  // Filter State
  const [filters, setFilters] = useState<Filters>({
    busTypes: [],
    timeRange: 'all',
    maxPrice: 1000
  });

  const loadInitialData = useCallback(async (lat?: number, lng?: number) => {
    try {
      const alertData = await getIntelligentAlerts(lat, lng);
      setAlerts(alertData);
      const image = await generateBusImage("a red KSRTC Super Fast bus driving through a misty Kerala mountain road at dusk, cinematic");
      setHeroImage(image);
    } catch (err) {
      console.error("Initial data load failed", err);
    }
  }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = { lat: position.coords.latitude, lng: position.coords.longitude };
          setUserLocation(loc);
          loadInitialData(loc.lat, loc.lng);
        },
        () => loadInitialData()
      );
    } else {
      loadInitialData();
    }
  }, [loadInitialData]);

  // Real-time filtering effect
  useEffect(() => {
    let result = [...allBuses];
    
    // Filter by Type
    if (filters.busTypes.length > 0) {
      result = result.filter(bus => filters.busTypes.includes(bus.type));
    }
    
    // Filter by Price
    result = result.filter(bus => bus.fare <= filters.maxPrice);
    
    // Filter by Time Range
    if (filters.timeRange !== 'all') {
      result = result.filter(bus => {
        const hour = parseInt(bus.expectedDepartureTime.split(':')[0]);
        switch (filters.timeRange) {
          case 'morning': return hour >= 0 && hour < 12;
          case 'afternoon': return hour >= 12 && hour < 16;
          case 'evening': return hour >= 16 && hour < 20;
          case 'night': return hour >= 20 && hour < 24;
          default: return true;
        }
      });
    }

    setFilteredBuses(result);
  }, [allBuses, filters]);

  const handleSearch = async (from: string, to: string) => {
    setLoading(true);
    setSearchInitiated(true);
    setError(null);
    setRouteInsight(null);
    try {
      const [busData, summary] = await Promise.all([
        fetchBusSchedules(from, to),
        getRouteLiveSummary(from, to, userLocation?.lat, userLocation?.lng)
      ]);

      setRouteInsight(summary);

      if (!busData || busData.length === 0) {
        setAllBuses([]);
      } else {
        const sortedBuses = [...busData].sort((a, b) => a.expectedDepartureTime.localeCompare(b.expectedDepartureTime));
        setAllBuses(sortedBuses);
      }
    } catch (err) {
      setError("Failed to fetch schedules. Please check your internet connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadSchedule = () => {
    if (filteredBuses.length === 0) return;

    const source = filteredBuses[0].source;
    const dest = filteredBuses[0].destination;
    const timestamp = new Date().toLocaleString('en-IN');
    
    let content = `KSRTC LIVE CONNECT - OFFLINE SCHEDULE\n`;
    content += `==========================================\n`;
    content += `ROUTE: ${source.toUpperCase()} TO ${dest.toUpperCase()}\n`;
    content += `GENERATED: ${timestamp}\n`;
    content += `==========================================\n\n`;
    
    content += `TYPE                | DEPART | ARRIVE | FARE  | ROUTE #\n`;
    content += `----------------------------------------------------------\n`;
    
    filteredBuses.forEach(bus => {
      const typeStr = bus.type.padEnd(19);
      const depStr = bus.expectedDepartureTime.padEnd(6);
      const arrStr = bus.expectedArrivalTime.padEnd(6);
      const fareStr = `₹${bus.fare}`.padEnd(5);
      content += `${typeStr} | ${depStr} | ${arrStr} | ${fareStr} | ${bus.routeNumber}\n`;
    });
    
    content += `\n----------------------------------------------------------\n`;
    content += `Note: Real-time delays may vary. Please arrive 15 mins early.\n`;
    content += `Safe Journey with KSRTC.\n`;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ksrtc_schedule_${source}_to_${dest}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-zinc-950 pb-24 text-zinc-100 selection:bg-red-500/30">
      <header className="relative pt-12 pb-28 px-6 overflow-hidden border-b border-zinc-900" role="banner">
        {heroImage && (
          <div className="absolute inset-0 z-0" aria-hidden="true">
            <img src={heroImage} alt="" className="w-full h-full object-cover opacity-30 grayscale-[0.2]" />
            <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/90 via-zinc-950/70 to-zinc-950"></div>
          </div>
        )}
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="animate-in fade-in slide-in-from-left-4 duration-700">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center shadow-lg transform -rotate-6" aria-hidden="true">
                  <span className="text-white font-black text-2xl">K</span>
                </div>
                <h1 className="text-4xl font-black tracking-tighter uppercase italic text-white">Live Connect</h1>
              </div>
              <p className="text-zinc-400 text-xl max-w-md font-medium">Kerala's smartest way to track <span className="text-red-500 font-bold">KSRTC</span> services.</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-6" id="main-content">
        <BusSearch 
          onSearch={handleSearch} 
          isLoading={loading} 
          filters={filters}
          onFiltersChange={setFilters}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-12">
          <div className="lg:col-span-2 space-y-6">
            {error && <div className="bg-red-500/10 border border-red-500/50 p-6 rounded-3xl text-red-500 text-center font-bold" role="alert">{error}</div>}

            {routeInsight && (
              <RouteInsights summary={routeInsight.text} links={routeInsight.links} />
            )}

            {!searchInitiated ? (
              <div className="bg-zinc-900/30 rounded-[2.5rem] p-16 text-center border-2 border-dashed border-zinc-800/50 backdrop-blur-sm">
                <div className="w-24 h-24 bg-zinc-900 rounded-3xl flex items-center justify-center mx-auto mb-6 text-zinc-700 shadow-inner group" aria-hidden="true">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 group-hover:text-red-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                   </svg>
                </div>
                <h2 className="text-3xl font-black text-zinc-200 mb-3 tracking-tight">Ready for your trip?</h2>
                <p className="text-zinc-500 max-w-sm mx-auto font-medium">Search for your destination to see live bus locations and arrival times.</p>
              </div>
            ) : loading ? (
              <div className="space-y-6" aria-busy="true" aria-label="Searching for buses">
                {[1, 2, 3].map(i => <div key={i} className="bg-zinc-900/40 rounded-3xl h-56 animate-pulse border border-zinc-800"></div>)}
              </div>
            ) : filteredBuses.length > 0 ? (
              <div className="space-y-6 animate-in slide-in-from-bottom-8 duration-700 pb-12" aria-live="polite">
                <div className="flex justify-between items-end px-2">
                   <div>
                     <h2 className="text-2xl font-black text-zinc-100">{filteredBuses.length} results matching filters</h2>
                     <p className="text-sm text-zinc-500 font-medium italic">Chronological order by departure time</p>
                   </div>
                   <button 
                    onClick={handleDownloadSchedule}
                    className="flex items-center gap-2 px-4 py-2 bg-zinc-900/50 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-all active-scale focus:outline-none focus:ring-2 focus:ring-red-600"
                    title="Download for offline access"
                    aria-label="Download bus schedule for offline access"
                   >
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                     </svg>
                     <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Offline Access</span>
                   </button>
                </div>
                {filteredBuses.map((bus, index) => (
                  <BusCard 
                    key={bus.id} 
                    bus={bus} 
                    onTrack={setTrackingBus} 
                    isPriority={index === 0 && bus.countdownMinutes > -5}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-zinc-900/50 rounded-[2.5rem] p-16 text-center border border-zinc-800" aria-live="polite">
                <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4 text-zinc-600" aria-hidden="true">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636" />
                  </svg>
                </div>
                <h3 className="text-xl font-black text-zinc-400 mb-2">No matching services</h3>
                <p className="text-zinc-600 text-sm max-w-xs mx-auto">Try adjusting your filters or expanding the price range to see more results.</p>
                <button 
                  onClick={() => setFilters({ busTypes: [], timeRange: 'all', maxPrice: 1000 })}
                  className="mt-6 px-6 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-xs font-black uppercase tracking-widest transition-colors focus:outline-none focus:ring-2 focus:ring-red-600"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>

          <div className="hidden lg:block space-y-6">
            <section className="bg-zinc-900/80 backdrop-blur-xl rounded-[2rem] p-8 shadow-2xl border border-zinc-800" aria-labelledby="network-status-heading">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" aria-hidden="true"></div>
                <h2 id="network-status-heading" className="font-black text-zinc-500 uppercase tracking-[0.2em] text-[10px]">Real-time Network Status</h2>
              </div>
              <div className="space-y-5">
                {alerts ? (
                  <div className="p-5 rounded-2xl bg-zinc-950/50 border border-zinc-800 transition-colors">
                    <p className="text-xs text-zinc-400 leading-relaxed font-medium whitespace-pre-wrap">{alerts}</p>
                    <div className="mt-4 pt-4 border-t border-zinc-800/50 flex items-center justify-between">
                       <span className="text-[8px] font-black uppercase text-zinc-600 tracking-widest">Grounding: Google Maps</span>
                       <div className="flex items-center gap-1.5" role="status" aria-label="System status online">
                         <div className="w-1 h-1 rounded-full bg-green-500"></div>
                         <span className="text-[8px] font-bold text-zinc-600 uppercase">Live Feed</span>
                       </div>
                    </div>
                  </div>
                ) : <p className="text-zinc-600 text-xs text-center italic" aria-live="polite">Fetching latest Kerala road conditions...</p>}
              </div>
            </section>
          </div>
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-zinc-950/90 backdrop-blur-xl border-t border-zinc-900 px-8 py-4 flex justify-around items-center z-40 safe-bottom" role="navigation" aria-label="Main navigation">
        {[
          { id: 'home', label: 'Home', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
          { id: 'trips', label: 'My Trips', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
          { id: 'alerts', label: 'Alerts', icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9' },
          { id: 'profile', label: 'Account', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' }
        ].map(tab => (
          <button 
            key={tab.id} 
            onClick={() => setActiveTab(tab.id)} 
            aria-current={activeTab === tab.id ? 'page' : undefined}
            className={`flex flex-col items-center gap-1.5 active-scale focus:outline-none focus:text-red-500 ${activeTab === tab.id ? 'text-red-500' : 'text-zinc-600'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={activeTab === tab.id ? 2.5 : 2} d={tab.icon} />
            </svg>
            <span className="text-[10px] font-black uppercase tracking-widest">{tab.label}</span>
          </button>
        ))}
      </nav>

      {trackingBus && <LiveTracker bus={trackingBus} onClose={() => setTrackingBus(null)} />}
    </div>
  );
};

export default App;

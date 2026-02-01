
import React from 'react';
import { Bus, BusType } from '../types';

interface BusCardProps {
  bus: Bus;
  onTrack: (bus: Bus) => void;
  isPriority?: boolean;
}

const getBusTypeColor = (type: string) => {
  if (type.includes('Minnal')) return 'bg-red-900';
  if (type.includes('Super Fast')) return 'bg-yellow-600 text-black';
  if (type.includes('Swift')) return 'bg-blue-700';
  return 'bg-red-700';
};

const getBusTypeIcon = (type: string) => {
  if (type.includes('Minnal')) return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
  if (type.includes('Super Fast')) return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
    </svg>
  );
  if (type.includes('Swift')) return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
    </svg>
  );
  if (type.includes('Fast Passenger')) return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h2m10-14V5a2 2 0 00-2-2h-2" />
    </svg>
  );
};

const BusCard: React.FC<BusCardProps> = ({ bus, onTrack, isPriority }) => {
  const isArrivingSoon = bus.countdownMinutes > 0 && bus.countdownMinutes <= 15;
  const hasDelay = bus.delayMinutes > 0;
  const isLowAvailability = bus.availableSeats <= 10;

  const cardAriaLabel = `Bus service ${bus.routeNumber}, ${bus.type}. From ${bus.source} to ${bus.destination}. Departing at ${hasDelay ? bus.expectedDepartureTime : bus.departureTime}. Fare ${bus.fare} Rupees.`;

  return (
    <article 
      className={`bg-zinc-900 rounded-3xl overflow-hidden shadow-xl border ${isPriority ? 'border-red-600 ring-1 ring-red-600/30 shadow-red-900/10' : 'border-zinc-800'} hover:border-zinc-600 hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)] hover:scale-[1.01] hover:-translate-y-1 transition-all duration-300 group flex flex-col md:flex-row relative cursor-default`}
      aria-label={cardAriaLabel}
    >
      {/* Duration Badge */}
      <div className="absolute top-4 left-4 z-10">
        <div className="px-2 py-1 bg-zinc-800/80 backdrop-blur rounded-lg text-[10px] font-black text-zinc-400 uppercase tracking-widest border border-zinc-700">
          <span className="sr-only">Travel duration: </span>{bus.totalDuration}
        </div>
      </div>

      {/* Timing Badge */}
      <div className="absolute top-4 right-4 z-10 flex flex-col items-end gap-2">
        {isPriority && (
          <div className="px-2 py-0.5 bg-red-600 text-[8px] font-black text-white uppercase tracking-[0.2em] rounded-md shadow-lg animate-pulse">
            Next Service
          </div>
        )}
        {bus.countdownMinutes > 0 ? (
          <div className={`px-3 py-1.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-2 ${isArrivingSoon ? 'bg-red-600 text-white animate-pulse' : 'bg-zinc-800 text-zinc-400'}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="sr-only">Arriving in: </span>{bus.countdownMinutes} mins
          </div>
        ) : (
          <div className="px-3 py-1.5 rounded-xl bg-green-600 text-white font-black text-xs uppercase tracking-wider flex items-center gap-2" role="status" aria-label="Service is currently live">
            <span className="w-2 h-2 rounded-full bg-white animate-ping" aria-hidden="true"></span>
            Live
          </div>
        )}
      </div>

      <div className="md:w-56 bg-zinc-950 p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-zinc-800 transition-colors group-hover:bg-zinc-900/30">
         <div className={`w-20 h-20 flex items-center justify-center rounded-2xl ${getBusTypeColor(bus.type)} bg-opacity-10 border border-zinc-800 mb-6 shrink-0 group-hover:scale-110 transition-transform duration-300`} aria-hidden="true">
            <div className={`${bus.type.includes('Super Fast') ? 'text-yellow-500' : 'text-red-500'} scale-[2]`}>
              {getBusTypeIcon(bus.type)}
            </div>
         </div>

         <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${getBusTypeColor(bus.type)} text-white shadow-xl shadow-black/20 text-center w-full justify-center`}>
            <span>{bus.type}</span>
         </div>
         
         {bus.fare && (
           <div className="mt-6 text-center">
             <span className="text-[10px] text-zinc-600 font-black uppercase tracking-widest block mb-0.5">Ticket Fare</span>
             <span className="text-2xl font-black text-white" aria-label={`${bus.fare} Rupees`}>₹{bus.fare}</span>
           </div>
         )}
      </div>

      <div className="flex-1 p-8">
        <div className="flex justify-between items-start mb-6">
          <div className="pr-24">
            <h3 className="text-2xl font-black text-zinc-100 tracking-tight mb-1">Route {bus.routeNumber}</h3>
            <p className="text-sm text-zinc-500 font-medium italic line-clamp-1">{bus.description}</p>
          </div>
          <div className="text-right hidden sm:block">
            <div 
              className={`flex items-center gap-1.5 text-sm font-black uppercase tracking-tighter ${hasDelay ? 'text-orange-500' : 'text-green-500'}`}
              role="status"
              aria-label={hasDelay ? `Delayed by ${bus.delayMinutes} minutes` : 'Operating on time'}
            >
              <div className={`w-2 h-2 rounded-full ${hasDelay ? 'bg-orange-500' : 'bg-green-500'}`} aria-hidden="true"></div>
              {hasDelay ? `${bus.delayMinutes}m delay` : 'On Time'}
            </div>
            <p className="text-[10px] text-zinc-600 font-bold mt-1 uppercase tracking-widest">{bus.currentStatus}</p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-8" aria-label="Route timeline">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-2">
              <span className={`text-3xl font-black ${hasDelay ? 'text-zinc-500 line-through text-xl' : 'text-white'}`} aria-label={`Scheduled departure: ${bus.departureTime}`}>
                {bus.departureTime}
              </span>
              {hasDelay && (
                <span className="text-3xl font-black text-white" aria-label={`Expected departure: ${bus.expectedDepartureTime}`}>
                  {bus.expectedDepartureTime}
                </span>
              )}
            </div>
            <span className="text-xs text-zinc-500 font-black uppercase tracking-widest">{bus.source}</span>
          </div>
          
          <div className="flex-1 flex flex-col items-center px-6 group/path" aria-hidden="true">
            <div className="w-full h-[1px] bg-zinc-800 relative">
               <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-zinc-900 p-1 group-hover:rotate-12 transition-transform">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-zinc-700" viewBox="0 0 20 20" fill="currentColor">
                   <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                   <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7h-3v7h3.05a2.5 2.5 0 014.9 0H18a1 1 0 001-1V7a1 1 0 00-1-1h-4z" />
                 </svg>
               </div>
            </div>
          </div>

          <div className="flex flex-col text-right">
            <div className="flex items-baseline gap-2 justify-end">
              <span className={`text-3xl font-black ${hasDelay ? 'text-zinc-500 line-through text-xl' : 'text-white'}`} aria-label={`Scheduled arrival: ${bus.arrivalTime}`}>
                {bus.arrivalTime}
              </span>
              {hasDelay && (
                <span className="text-3xl font-black text-white" aria-label={`Expected arrival: ${bus.expectedArrivalTime}`}>
                  {bus.expectedArrivalTime}
                </span>
              )}
            </div>
            <span className="text-xs text-zinc-500 font-black uppercase tracking-widest">{bus.destination}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-6 border-t border-zinc-800/50 gap-4">
          <div className="flex flex-col gap-2">
             <div className="flex items-center gap-3">
               <div className="flex items-center text-[11px] font-black uppercase tracking-tighter" role="status">
                 <span className={`${isLowAvailability ? 'text-red-500 animate-pulse' : 'text-green-500'} mr-2 text-base`} aria-hidden="true">●</span>
                 <span className={isLowAvailability ? 'text-red-400' : 'text-zinc-400'}>
                   {isLowAvailability ? 'Limited Availability' : 'Seats Available'}
                 </span>
               </div>
               {isLowAvailability && (
                 <span className="px-2 py-0.5 bg-red-600/10 border border-red-600/30 text-[8px] font-black text-red-500 uppercase rounded-md animate-pulse">
                   Filling Fast
                 </span>
               )}
             </div>
          </div>

          <button 
            onClick={() => onTrack(bus)}
            aria-label={`Open real-time tracking for route ${bus.routeNumber}`}
            className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all transform hover:scale-105 active:scale-95 shadow-xl focus:outline-none focus:ring-2 focus:ring-red-600 ${isArrivingSoon ? 'bg-red-600 text-white shadow-red-900/20' : 'bg-white text-black shadow-white/5 hover:bg-zinc-200'}`}
          >
            Full Tracking
          </button>
        </div>
      </div>
    </article>
  );
};

export default BusCard;

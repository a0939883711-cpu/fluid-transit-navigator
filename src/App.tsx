import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Map as MapIcon, 
  Route, 
  Star, 
  Settings, 
  Navigation, 
  ArrowLeft, 
  Share2, 
  Clock, 
  ArrowRight, 
  Bus, 
  User,
  MoreVertical,
  ChevronRight,
  MapPin,
  MoveVertical,
  Wifi,
  Snowflake,
  Armchair
} from 'lucide-react';
import { Screen, BusStop, RouteStep, SuggestedRoute } from './types';
import { fetchNearbyStops, fetchRouteSteps, fetchSuggestedRoutes } from './api/client';

// We now fetch data from API, so these are states in the App or Screens


// Components will fetch their own data or receive it from parent

const BottomNav = ({ activeTab, onTabChange }: { activeTab: Screen, onTabChange: (tab: Screen) => void }) => {
  const tabs = [
    { id: 'map', label: 'Map', icon: MapIcon },
    { id: 'planner', label: 'Planner', icon: Route },
    { id: 'favorites', label: 'Favorites', icon: Star },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-8 pt-4 bg-surface-container-lowest/90 backdrop-blur-2xl rounded-t-[32px] shadow-[0_-8px_40px_rgba(0,0,0,0.04)]">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id as Screen)}
            className={`flex flex-col items-center justify-center px-6 py-2 rounded-2xl transition-all duration-300 ${
              isActive ? 'bg-primary-fixed text-primary' : 'text-outline'
            }`}
          >
            <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[11px] font-semibold mt-1">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

const Header = ({ title, onBack, showProfile = true }: { title: string, onBack?: () => void, showProfile?: boolean }) => (
  <header className="fixed top-0 left-0 w-full z-50 flex items-center justify-between px-6 h-20 glass">
    <div className="flex items-center gap-4">
      {onBack ? (
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-surface-container transition-colors">
          <ArrowLeft size={24} className="text-primary" />
        </button>
      ) : (
        <Search size={24} className="text-primary" />
      )}
      <h1 className="text-lg font-bold tracking-tight text-on-surface">{title}</h1>
    </div>
    <div className="flex items-center gap-3">
      <button className="p-2 rounded-full hover:bg-surface-container transition-colors">
        <Share2 size={20} className="text-outline" />
      </button>
      {showProfile && (
        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary-fixed">
          <img 
            src="https://picsum.photos/seed/user/100/100" 
            alt="Profile" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      )}
    </div>
  </header>
);

// --- Screens ---

const MapScreen = ({ onSelectStop, stops }: { onSelectStop: () => void, stops: BusStop[] }) => {
  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* Map Background */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuC8T01GpKLpngerXgvui1yAfXdAQmIFaZd22Se-ewlZl9SdgtOPZjLRXhZE5TrfVk--c2Vsg1w_biGbp4Alk-ke7w7NPpbQLOoxSaQQdrDwNoqODo2XjlJEIhBC4yWQcmUPkGqk_8p3-T7W8z0XyUqpFDTGLrorTQdenEjhsFS7rXZJOhHvslu1T-6Z2CBeTUZJoxaaIViqM-w3_ggj9MKGTq0qAWVrTS6HuWaLjqur8LbAtqcLHYnVSULTzSz6cl-U8Hm7mIWtLD4" 
          alt="Map" 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-surface-dim/10 pointer-events-none" />
      </div>

      {/* Floating Search */}
      <div className="absolute top-4 left-4 right-4 z-20">
        <div className="glass h-14 rounded-full px-6 flex items-center gap-4 shadow-lg">
          <Search size={20} className="text-primary" />
          <span className="text-primary font-semibold">Search destinations</span>
          <div className="ml-auto w-8 h-8 rounded-full overflow-hidden">
            <img src="https://picsum.photos/seed/user/100/100" alt="User" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
        </div>
      </div>

      {/* Location Button */}
      <button className="absolute bottom-[420px] right-6 z-20 w-14 h-14 bg-surface-container-lowest rounded-2xl flex items-center justify-center shadow-xl active:scale-95 transition-transform">
        <Navigation size={24} className="text-primary fill-primary" />
      </button>

      {/* Bottom Sheet */}
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        className="absolute bottom-0 left-0 w-full z-30 bg-surface-container-lowest/95 backdrop-blur-2xl rounded-t-[40px] p-8 pb-32 shadow-[0_-8px_40px_rgba(0,0,0,0.08)]"
      >
        <div className="w-12 h-1.5 bg-outline-variant/30 rounded-full mx-auto mb-8" />
        
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-sm font-bold text-secondary uppercase tracking-wider mb-1">Explore Transit</p>
            <h2 className="text-3xl font-extrabold text-on-surface tracking-tight">Nearby Stops</h2>
          </div>
          <div className="bg-primary-container text-on-primary-container px-4 py-2 rounded-full text-sm font-bold">
            Live Now
          </div>
        </div>

        <div className="space-y-4">
          {stops.map((stop) => (
            <div 
              key={stop.id}
              onClick={onSelectStop}
              className="group p-5 rounded-3xl bg-surface-container-low hover:bg-surface-container transition-all cursor-pointer"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white ${stop.id === '1' ? 'bg-primary' : 'bg-secondary'}`}>
                    <Bus size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-on-surface">{stop.name}</h3>
                    <p className="text-sm text-on-surface-variant font-medium">{stop.distance} • {stop.location}</p>
                  </div>
                </div>
                <div className={`${stop.id === '1' ? 'bg-tertiary-container text-on-tertiary-container' : 'bg-surface-container-highest text-on-surface-variant'} px-4 py-2 rounded-xl font-extrabold text-xl`}>
                  {stop.nextBus.split(' ')[0]} <span className="text-xs uppercase">min</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                {stop.routes.map(route => (
                  <span key={route} className="px-3 py-1 bg-surface-container-highest rounded-full text-xs font-bold text-on-surface-variant">
                    {route}
                  </span>
                ))}
                <span className="ml-auto text-xs font-bold text-primary flex items-center gap-1">
                  View all routes <ArrowRight size={14} />
                </span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

const RouteDetailsScreen = ({ onBack, routeSteps }: { onBack: () => void, routeSteps: RouteStep[] }) => {
  return (
    <div className="min-h-screen bg-surface pb-32">
      <Header title="Route details" onBack={onBack} />
      
      <main className="pt-24 px-6 max-w-2xl mx-auto">
        <section className="bg-surface-container-lowest rounded-3xl p-6 shadow-sm mb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="bg-primary text-on-primary font-extrabold text-3xl px-4 py-1 rounded-xl">284</span>
                <ArrowRight className="text-outline-variant" />
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight text-on-surface">to Taipei Station</h2>
              <p className="text-on-surface-variant text-sm font-medium flex items-center gap-2 mt-2">
                <Clock size={16} />
                Every 12-15 mins • Next in 3 mins
              </p>
            </div>
            <button className="bg-surface-container-high hover:bg-surface-container-highest transition-colors flex items-center gap-2 px-4 py-2 rounded-full">
              <MoveVertical size={16} className="text-primary" />
              <span className="text-xs font-bold text-on-surface">Return Route</span>
            </button>
          </div>
          
          <div className="w-full h-28 rounded-2xl overflow-hidden relative">
            <img 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDyJ-V1AaIn1gvKKT0sfxiPm4vaIwWXwrHrAzzR1dcGUeRBgRlaFQKt20sxCbUcCz2tgI8C9rfuBsNjpZqeFDJq2nWoXBN1vUQOT4ZJv3kCg0777-C92Cdmgve6zoXF40bh9PcO4a8Pf2cZNh0hYgVpzbo612ycA80XC5MvwGlYGd3WrbsveTfYp0Ci42KKb1xkCA-OapHSWZFuwjWzhKRooGR8NndFZ4DRdR2iduz1ITH4wFCUrjh5Q-Y6Qu05ORVMa6-u-xgwom8" 
              alt="Map" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/80 to-transparent" />
          </div>
        </section>

        <div className="relative pl-12 space-y-0">
          {/* Timeline Line */}
          <div className="absolute left-[19px] top-8 bottom-8 w-0.5 border-l-2 border-dashed border-outline-variant/50" />
          
          {routeSteps.map((step) => (
            <div key={step.id} className="relative py-4">
              {/* Indicator */}
              <div className="absolute -left-12 top-1/2 -translate-y-1/2 z-10">
                {step.isCurrent ? (
                  <div className="w-10 h-10 rounded-full bg-primary shadow-lg flex items-center justify-center text-white ring-8 ring-primary-fixed">
                    <Bus size={20} />
                  </div>
                ) : step.isDestination ? (
                  <div className="w-10 h-10 rounded-full bg-on-surface border-4 border-surface flex items-center justify-center text-white">
                    <MapPin size={18} />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-surface-container-highest border-4 border-surface flex items-center justify-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-outline" />
                  </div>
                )}
              </div>

              <div className={`flex-1 ${step.isCurrent ? 'bg-primary-fixed/20 p-5 rounded-2xl border border-primary/10' : ''}`}>
                <div className="flex justify-between items-start">
                  <h3 className={`text-lg font-bold ${step.isCurrent ? 'text-primary' : 'text-on-surface'}`}>{step.name}</h3>
                  <div className="text-right">
                    {step.isCurrent ? (
                      <span className="bg-tertiary-container text-on-tertiary-container text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full">Arriving Now</span>
                    ) : (
                      <span className="text-on-surface-variant font-bold text-sm">{step.time}</span>
                    )}
                  </div>
                </div>
                <p className="text-on-surface-variant text-xs font-medium mt-1">{step.status}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 mt-12">
          <div className="bg-surface-container-low p-5 rounded-3xl">
            <Armchair className="text-primary mb-3" size={24} />
            <p className="text-[10px] font-black text-outline uppercase tracking-widest mb-1">Crowd Level</p>
            <p className="font-extrabold text-on-surface">Seats Available</p>
          </div>
          <div className="bg-surface-container-low p-5 rounded-3xl">
            <Snowflake className="text-primary mb-3" size={24} />
            <p className="text-[10px] font-black text-outline uppercase tracking-widest mb-1">Conditions</p>
            <p className="font-extrabold text-on-surface">24°C • Cool</p>
          </div>
        </div>
      </main>
    </div>
  );
};

const PlannerScreen = ({ suggestedRoutes }: { suggestedRoutes: SuggestedRoute[] }) => {
  return (
    <div className="min-h-screen bg-surface pb-32">
      <Header title="Route Planner" />
      
      <main className="pt-24 px-6 max-w-2xl mx-auto">
        <section className="bg-surface-container-lowest p-6 rounded-[32px] shadow-sm relative mb-8">
          <div className="space-y-4">
            <div className="flex items-center gap-4 bg-surface-container-low p-4 rounded-2xl">
              <Navigation size={20} className="text-primary fill-primary" />
              <div className="flex-1">
                <p className="text-[10px] font-black text-outline uppercase tracking-widest">Starting Point</p>
                <p className="font-bold text-on-surface">Current Location</p>
              </div>
            </div>
            
            <div className="absolute right-10 top-1/2 -translate-y-1/2 z-10">
              <button className="bg-primary text-white p-4 rounded-full shadow-xl active:scale-95 transition-transform">
                <MoveVertical size={24} />
              </button>
            </div>

            <div className="flex items-center gap-4 bg-surface-container-low p-4 rounded-2xl">
              <MapPin size={20} className="text-error fill-error" />
              <div className="flex-1">
                <p className="text-[10px] font-black text-outline uppercase tracking-widest">Destination</p>
                <input 
                  type="text" 
                  placeholder="Where to?" 
                  className="w-full bg-transparent border-none p-0 font-bold text-on-surface focus:ring-0 placeholder:text-outline/50"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="mb-8 rounded-3xl overflow-hidden h-48 relative shadow-sm">
          <img 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuC1S80P9pgE0dVhHbNpp9h4s2mDTNRGE9pwkbia45wFfxvR1LEgtdT799N9opIm7yvqT6p10tEUF5z6lIHhey1RV0w58Yt4zsRWbNQcEqy_O0fGdH9ZLWh46pmFKlEgfRULG7S2VHBmHJTSZ7talzww3_dEFftb0qc53mXzyWu77GDReIzVLNfa33vSXJww7NdHuaRRmPf6yb3MSw3U489imzKe7vtJOKIq4SqUr7ht7yFe8K7HlMtbKn7DqfaLOB6T5Suxg3nKqFI" 
            alt="Map" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute bottom-4 left-4 glass px-4 py-2 rounded-full flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-bold text-on-surface">Live traffic updates active</span>
          </div>
        </section>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-on-surface">Suggested Routes</h2>
          <button className="text-sm font-bold text-primary bg-primary-fixed px-4 py-1.5 rounded-full">Sort by Fastest</button>
        </div>

        <div className="space-y-4">
          {suggestedRoutes.map((route) => (
            <div key={route.id} className="bg-surface-container-lowest p-6 rounded-3xl shadow-sm border-l-4 border-primary/20 hover:border-primary transition-all">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-on-surface">{route.duration}</span>
                    <span className="text-sm font-bold text-outline">mins</span>
                  </div>
                  <p className="text-sm text-outline font-medium mt-1">{route.startTime} - {route.endTime}</p>
                </div>
                {route.tag && (
                  <div className={`px-3 py-1 rounded-lg ${route.tag === 'FASTEST' ? 'bg-tertiary-container text-on-tertiary-container' : 'bg-surface-container-high text-on-surface-variant'}`}>
                    <span className="text-[10px] font-black tracking-widest">{route.tag}</span>
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-3">
                {route.segments.map((seg, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl ${seg.type === 'bus' ? 'bg-primary/10 text-primary border border-primary/10' : 'bg-surface-container-low text-outline'}`}>
                      {seg.type === 'walk' ? <Navigation size={14} className="rotate-45" /> : <Bus size={14} />}
                      <span className="text-xs font-bold">{seg.value}</span>
                    </div>
                    {idx < route.segments.length - 1 && <ChevronRight size={14} className="text-outline-variant" />}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

const StopDetailsScreen = ({ onBack, onSelectRoute }: { onBack: () => void, onSelectRoute: () => void }) => {
  return (
    <div className="min-h-screen bg-surface pb-32">
      <Header title="Stop details" onBack={onBack} />
      
      <main className="pt-24 px-6 max-w-2xl mx-auto">
        <section className="mb-8">
          <div className="relative rounded-3xl overflow-hidden mb-6 aspect-[16/9] shadow-sm">
            <img 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuB2Mym-RNl_-p7u1tE67yEHbzxHzxMBMu3FGBKR52cui4RluO8z2a0w5yVQglXvB2aS0Bp7rgJ-WERTd9LWbFu1G2dLwDhkny0qptg0k9dKLy_AUwtmWlTZlcfUpz3ZZK6qwNWKVtp_njyK-cnt2vLjbsZUOLWWGAnIWMns-s_N8_4msB5fSI9ll0P2ZSq5RUa7dmFVR2jq9kUL0lhO8eq-UyXcJwIxywtlVvWHZstnE0w8hu4RyUvi7EvpNLXSiOO0W4f1DakXxKw" 
              alt="Stop Map" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl flex items-center gap-2">
              <MapPin size={16} className="text-primary fill-primary" />
              <span className="text-xs font-bold text-on-surface">Zhongxiao W. Rd.</span>
            </div>
          </div>

          <div className="flex justify-between items-start gap-4">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-on-surface mb-1">Taipei Main Station (Zhongxiao)</h2>
              <p className="text-on-surface-variant font-bold flex items-center gap-2">
                <Bus size={18} />
                Major Transit Hub • Platform 2
              </p>
            </div>
            <button className="flex items-center gap-2 px-6 py-3 rounded-full bg-surface-container-lowest shadow-sm border border-outline-variant/10">
              <Star size={20} className="text-primary" />
              <span className="font-bold text-sm text-primary">Save</span>
            </button>
          </div>
        </section>

        <div className="mb-8">
          <div className="relative">
            <Search size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-primary" />
            <input 
              type="text" 
              placeholder="Search routes at this stop..." 
              className="w-full bg-surface-container-highest/50 border-none rounded-full py-4 pl-14 pr-6 focus:ring-2 focus:ring-primary/20 font-medium text-sm"
            />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-on-surface-variant font-black text-[10px] uppercase tracking-[0.2em] mb-4 px-2">Live Departures</h3>
          
          {[
            { route: '204', to: 'DONGHU', dest: 'Donghu Station', time: '3', status: 'On time • 1.2km away', active: true },
            { route: '212', to: 'NANGANG', dest: 'Old Nangang Dist. Office', time: '12', status: 'Moderate traffic' },
            { route: '284', to: 'XIZHI', dest: 'Xizhi Main Office', time: 'Arriving', status: 'Now at stop', active: true },
            { route: '299', to: 'FU JEN UNIV', dest: 'Fu Jen Catholic University', time: '18', status: 'Scheduled' },
          ].map((item, idx) => (
            <div 
              key={idx} 
              onClick={onSelectRoute}
              className="bg-surface-container-lowest p-5 rounded-3xl flex items-center justify-between shadow-sm border border-outline-variant/10 cursor-pointer hover:bg-surface-container-low transition-colors"
            >
              <div className="flex items-center gap-5">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${item.active ? 'bg-primary text-white' : 'bg-primary/10 text-primary'}`}>
                  <span className="font-black text-xl">{item.route}</span>
                </div>
                <div>
                  <p className="text-[10px] font-black text-primary mb-0.5 uppercase tracking-widest">TO {item.to}</p>
                  <p className="text-on-surface font-bold text-lg leading-tight">{item.dest}</p>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <div className={`${item.time === 'Arriving' || item.active ? 'bg-tertiary-container text-on-tertiary-container' : 'bg-surface-container-high text-on-surface-variant'} font-black text-2xl px-4 py-2 rounded-2xl`}>
                  {item.time} {item.time !== 'Arriving' && <span className="text-xs">MIN</span>}
                </div>
                <p className={`text-[10px] mt-1 font-bold ${item.time === 'Arriving' ? 'text-tertiary' : 'text-on-surface-variant'}`}>{item.status}</p>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('map');
  const [stops, setStops] = useState<BusStop[]>([]);
  const [routeSteps, setRouteSteps] = useState<RouteStep[]>([]);
  const [suggestedRoutes, setSuggestedRoutes] = useState<SuggestedRoute[]>([]);
  
  useEffect(() => {
    fetchNearbyStops().then(setStops).catch(console.error);
    fetchRouteSteps().then(setRouteSteps).catch(console.error);
    fetchSuggestedRoutes().then(setSuggestedRoutes).catch(console.error);
  }, []);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'map':
        return <MapScreen stops={stops} onSelectStop={() => setCurrentScreen('stop-details')} />;
      case 'planner':
        return <PlannerScreen suggestedRoutes={suggestedRoutes} />;
      case 'stop-details':
        return <StopDetailsScreen onBack={() => setCurrentScreen('map')} onSelectRoute={() => setCurrentScreen('route-details')} />;
      case 'route-details':
        return <RouteDetailsScreen routeSteps={routeSteps} onBack={() => setCurrentScreen('stop-details')} />;
      default:
        return <div className="p-20 text-center text-outline">Screen coming soon...</div>;
    }
  };

  return (
    <div className="relative min-h-screen">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScreen}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>

      {(currentScreen === 'map' || currentScreen === 'planner' || currentScreen === 'favorites' || currentScreen === 'settings') && (
        <BottomNav activeTab={currentScreen} onTabChange={setCurrentScreen} />
      )}
    </div>
  );
}

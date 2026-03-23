import Link from 'next/link';
import { getSleeperData, TARGET_LEAGUES, mockKingsleyTakes, getAllTimeManagerStats } from '@/lib/sleeper';
import VideoPlayer from '@/components/VideoPlayer';

export default async function Home() {
  const leagues = await getSleeperData(TARGET_LEAGUES);
  const allTimeManagers = await getAllTimeManagerStats();

  // --- 1. CALCULATE TOP 3 MANAGERS ---
  const managerTotals: Record<string, { name: string, totalWins: number, totalFpts: number, leaguesPlayed: number }> = {};
  
  Object.values(leagues).forEach((leagueData: any) => {
    leagueData.standings.forEach((team: any) => {
      const managerKey = team.username ? team.username.toLowerCase() : "unknown";
      if (managerKey === "unknown") return;

      if (!managerTotals[managerKey]) {
        managerTotals[managerKey] = {
            name: `@${team.username.toLowerCase()}`, 
            totalWins: 0,
            totalFpts: 0,
            leaguesPlayed: 0
        };
      }
      
      managerTotals[managerKey].totalWins += team.wins;
      managerTotals[managerKey].totalFpts += team.fpts;
      managerTotals[managerKey].leaguesPlayed += 1;
    });
  });

  const top3Managers = Object.values(managerTotals)
    .sort((a, b) => b.totalFpts - a.totalFpts)
    .slice(0, 3);

  // --- 2. POSITIONAL LEADERS ---
  const topNFLPlayers = [
    { 
      position: "QB", name: "Josh Allen", team: "BUF", points: 364.62, 
      image: "https://sleepercdn.com/content/nfl/players/thumb/4984.jpg" 
    },
    { 
      position: "RB", name: "Christian McCaffrey", team: "SF", points: 365.6, 
      image: "https://sleepercdn.com/content/nfl/players/thumb/4034.jpg" 
    },
    { 
      position: "WR", name: "Puka Nacua", team: "LAR", points: 311.5, 
      image: "https://sleepercdn.com/content/nfl/players/thumb/9493.jpg" 
    },
    { 
      position: "WR", name: "Jaxon Smith-Njigba", team: "SEA", points: 302.4, 
      image: "https://sleepercdn.com/content/nfl/players/thumb/9488.jpg" 
    },
    { 
      position: "TE", name: "Trey McBride", team: "ARI", points: 252.9, 
      image: "https://sleepercdn.com/content/nfl/players/thumb/8130.jpg" 
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-500/30 pb-20">
      
      {/* --- 1. THE APP HEADER --- */}
      <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 px-4 md:px-8 py-4 flex items-center justify-between shadow-sm">
         {/* Logo is now a clickable home link */}
         <Link href="/" className="font-black text-2xl tracking-tighter uppercase italic text-slate-900 hover:opacity-80 transition-opacity">
            Grundle<span className="text-blue-600">Munchers</span>
         </Link>
         
         {/* Dynamic Leagues Navigation */}
         <div className="hidden lg:flex items-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            {Object.entries(leagues).map(([league_id, data]: [string, any]) => (
                <Link href={`/league/${league_id}`} key={league_id} className="hover:text-blue-600 transition-colors truncate max-w-[150px]">
                    {data.name}
                </Link>
            ))}
         </div>
         
         {/* Clean SVG User Icon */}
         <div className="w-10 h-10 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:border-blue-200 transition-colors cursor-pointer shrink-0">
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
             </svg>
         </div>
      </nav>

      {/* --- 2. MAIN DASHBOARD GRID --- */}
      <div className="p-4 md:p-8 max-w-[1600px] mx-auto mt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LEFT RAIL: The League Hub */}
            <div className="lg:col-span-3">
                <div className="bg-white border border-slate-200 rounded-[32px] p-6">
                    <div className="flex items-center mb-6 px-2">
                        <h2 className="text-sm font-medium text-slate-500 tracking-wide uppercase">Active Leagues</h2>
                    </div>
                    
                    <div className="flex flex-col">
                        {Object.entries(leagues).map(([league_id, data]: [string, any], index, array) => (
                        <Link href={`/league/${league_id}`} key={league_id} className={`group block py-4 px-2 hover:bg-slate-50 rounded-2xl transition-colors ${index !== array.length - 1 ? 'border-b border-slate-100' : ''}`}>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">{data.name}</p>
                                    <p className="text-lg font-light text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors">{data.champ}</p>
                                </div>
                                <div className="text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all">
                                    &rarr;
                                </div>
                            </div>
                        </Link>
                        ))}
                    </div>
                </div>
            </div>

            {/* CENTER FEED: Global Rankings */}
            <div className="lg:col-span-6">
                <div className="bg-white border border-slate-200 rounded-[32px] overflow-hidden flex flex-col h-full">
                    
                    {/* Top Half: Current Season */}
                    <div className="p-8 pb-10">
                        <div className="flex items-center mb-8">
                            <h2 className="text-sm font-medium text-slate-500 tracking-wide uppercase">Latest Season Leaders</h2>
                        </div>
                        <ul className="space-y-2">
                            {top3Managers.map((manager, i) => (
                                <li key={i} className="flex justify-between items-center group/item hover:bg-slate-50 p-3 -mx-3 rounded-2xl transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-medium ${i === 0 ? 'bg-yellow-100 text-yellow-700' : i === 1 ? 'bg-slate-100 text-slate-600' : 'bg-orange-50 text-orange-700'}`}>
                                            {i + 1}
                                        </div>
                                        <div>
                                            <p className="font-medium text-slate-900 text-lg tracking-tight group-hover/item:text-blue-600 transition-colors">{manager.name}</p>
                                            <p className="text-sm text-slate-400 font-light">{manager.leaguesPlayed} Leagues • {manager.totalWins} Wins</p>
                                        </div>
                                    </div>
                                    <span className="font-light text-3xl text-slate-800 tracking-tighter">
                                        {Math.round(manager.totalFpts)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Bottom Half: All-Time Hall of Fame */}
                    <div className="relative bg-[#0d131f] p-8 mt-auto group flex-grow">
                        <div className="absolute top-0 left-0 w-full h-[1px] bg-slate-800"></div>
                        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 blur-[80px] rounded-full pointer-events-none group-hover:bg-amber-500/20 transition-all duration-700"></div>
                        
                        <div className="relative z-10">
                            <div className="flex items-center mb-8">
                                <h3 className="text-sm font-medium text-slate-400 tracking-wide uppercase">All-Time Hall of Fame</h3>
                            </div>
                            <ul className="space-y-2">
                                {allTimeManagers.map((manager, i) => (
                                    <li key={i} className="flex justify-between items-center group/item hover:bg-white/5 p-3 -mx-3 rounded-2xl transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-medium border ${i === 0 ? 'bg-amber-500/20 border-amber-500/30 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.2)]' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}>
                                                {i + 1}
                                            </div>
                                            <div>
                                                <p className="font-medium text-white text-lg tracking-tight group-hover/item:text-amber-400 transition-colors">{manager.name}</p>
                                                <p className="text-sm text-slate-400 font-light">{manager.leaguesPlayed} Seasons • {manager.totalWins} Wins</p>
                                            </div>
                                        </div>
                                        <span className="font-light text-3xl text-amber-400 tracking-tighter drop-shadow-[0_0_8px_rgba(251,191,36,0.3)]">
                                            {Math.round(manager.totalFpts)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                </div>
            </div>

            {/* RIGHT RAIL: Kingsley's Corner & Players */}
            <div className="lg:col-span-3">
                <div className="bg-white border border-slate-200 rounded-[32px] p-6 h-full">
                    
                    {/* Kingsley's Corner */}
                    <div className="mb-10">
                        <div className="flex items-center justify-between mb-6 px-2">
                            <h2 className="text-sm font-medium text-slate-500 tracking-wide uppercase">Kingsley's Corner</h2>
                        </div>
                        
                        <div className="rounded-[20px] overflow-hidden border border-slate-100 bg-slate-50 mb-6">
                            <VideoPlayer videoId="O20xJkVpi90" />
                        </div>
                        
                        <div className="px-2">
                            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Latest Takes</h3>
                            <ul className="space-y-4">
                                {mockKingsleyTakes.map((take, index) => (
                                    <li key={index} className="border-l-2 border-slate-200 pl-4 py-1">
                                        <p className="text-xs font-light text-slate-700 leading-relaxed tracking-tight">"{take}"</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Clean Divider Line */}
                    <hr className="border-slate-100 my-8" />

                    {/* Positional Leaders */}
                    <div className="px-2">
                        <div className="flex items-center mb-6">
                            <h3 className="text-sm font-medium text-slate-500 tracking-wide uppercase">Top Scoring</h3>
                        </div>
                        <div className="flex flex-col gap-5">
                            {topNFLPlayers.map((player) => (
                                <div key={player.name} className="flex items-center justify-between group cursor-pointer">
                                    <div className="flex items-center gap-3">
                                        <img src={player.image} alt={player.name} className="w-10 h-10 rounded-full bg-slate-50 object-cover border border-slate-200 group-hover:border-blue-400 transition-colors" />
                                        <div>
                                            <p className="font-medium text-slate-900 text-sm group-hover:text-blue-600 transition-colors tracking-tight">{player.name}</p>
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <span className="text-[9px] font-bold text-blue-600 uppercase tracking-wider">{player.position}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <p className="font-light text-lg text-slate-600 group-hover:text-blue-600 transition-colors tracking-tighter">
                                        {Math.round(player.points)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
            
        </div>
      </div>
    </main>
  );
}
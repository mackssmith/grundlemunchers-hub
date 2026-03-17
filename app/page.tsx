import Link from 'next/link';
import { getSleeperData, TARGET_LEAGUES, mockKingsleyTakes, getAllTimeManagerStats } from '@/lib/sleeper';
import VideoPlayer from '@/components/VideoPlayer';

export default async function Home() {
  const leagues = await getSleeperData(TARGET_LEAGUES);
  const allTimeManagers = await getAllTimeManagerStats();

  // --- 1. CALCULATE TOP 3 MANAGERS (AGGREGATED BY USERNAME) ---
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

  // --- 2. HARDCODED POSITIONAL LEADERS (With Headshots!) ---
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
      image: "https://sleepercdn.com/content/nfl/players/thumb/9167.jpg" 
    },
    { 
      position: "WR", name: "Jaxon Smith-Njigba", team: "SEA", points: 302.4, 
      image: "https://sleepercdn.com/content/nfl/players/thumb/9205.jpg" 
    },
    { 
      position: "TE", name: "Trey McBride", team: "ARI", points: 252.9, 
      image: "https://sleepercdn.com/content/nfl/players/thumb/8150.jpg" 
    },
  ];

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900 font-sans selection:bg-blue-500/30 pb-20">
      
      {/* --- HERO SECTION --- */}
      <header className="bg-slate-50 border-b-4 border-b-red-600 pt-16 pb-12 px-8 text-center relative shadow-sm">
         <div className="absolute top-0 left-0 w-full h-1 bg-slate-900"></div>
         <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tighter uppercase italic mb-3">
            Grundle<span className="text-red-600">Munchers</span>
         </h1>
         <p className="text-slate-500 font-bold tracking-[0.2em] uppercase text-sm md:text-base">
            Official Fantasy Football Hub
         </p>
      </header>

      <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-16 mt-4">

        {/* --- CHAMPIONS GRID --- */}
        <section id="champions">
          <h2 className="text-2xl font-black text-slate-900 mb-6 uppercase tracking-wider flex items-center gap-3">
            <span className="w-2 h-6 bg-yellow-500 rounded-sm"></span> 
            Reigning Champions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Object.entries(leagues).map(([league_id, data]: [string, any]) => (
              <Link href={`/league/${league_id}`} key={league_id} className="group block">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 hover:border-blue-500 hover:shadow-md transition-all duration-300 relative overflow-hidden shadow-sm group-hover:-translate-y-1">
                  <div className="absolute -top-4 -right-4 text-7xl opacity-5 group-hover:opacity-10 transition-opacity grayscale group-hover:grayscale-0">🏆</div>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">{data.name}</p>
                  <p className="text-2xl font-black text-slate-900 group-hover:text-blue-700 transition-colors">{data.champ}</p>
                  <div className="mt-4 flex items-center text-xs text-blue-600 font-bold uppercase tracking-wider group-hover:text-blue-800 transition-colors">
                    View League Data &rarr;
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* --- MAIN DASHBOARD GRID --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* LEFT COLUMN: The Leaderboards */}
            <div className="lg:col-span-2 space-y-10">
                <section id="best-performers">
                    <h2 className="text-2xl font-black text-slate-900 mb-6 uppercase tracking-wider flex items-center gap-3">
                        <span className="w-2 h-6 bg-blue-600 rounded-sm"></span> 
                        Global Leaderboards
                    </h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Current Season Managers */}
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 border-b border-slate-200 pb-3">Latest Season Top 3</h3>
                            <ul className="space-y-4">
                                {top3Managers.map((manager, i) => (
                                    <li key={i} className="flex justify-between items-center group">
                                        <div className="flex items-center gap-4">
                                            <span className={`font-black text-xl w-6 text-center ${i === 0 ? 'text-yellow-500' : i === 1 ? 'text-slate-400' : 'text-amber-700'}`}>{i + 1}</span>
                                            <div>
                                                <p className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors">{manager.name}</p>
                                                <p className="text-xs text-slate-500 font-medium">{manager.leaguesPlayed} Leagues • {manager.totalWins} Wins</p>
                                            </div>
                                        </div>
                                        <span className="font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg text-sm border border-slate-200">
                                            {Math.round(manager.totalFpts * 100) / 100}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* All-Time Managers (Hall of Fame) */}
                        <div className="bg-gradient-to-br from-amber-50 to-orange-50/50 border border-amber-200 rounded-2xl p-6 shadow-sm relative overflow-hidden hover:shadow-md transition-shadow">
                            <h3 className="text-xs font-bold text-amber-700 uppercase tracking-widest mb-4 border-b border-amber-200/50 pb-3">All-Time Hall of Fame</h3>
                            <ul className="space-y-4 relative z-10">
                                {allTimeManagers.map((manager, i) => (
                                    <li key={i} className="flex justify-between items-center group">
                                        <div className="flex items-center gap-4">
                                            <span className="font-black text-xl w-6 text-center text-amber-600">{i + 1}</span>
                                            <div>
                                                <p className="font-bold text-slate-900 group-hover:text-amber-700 transition-colors">{manager.name}</p>
                                                <p className="text-xs text-amber-700/70 font-medium">{manager.leaguesPlayed} Seasons • {manager.totalWins} Wins</p>
                                            </div>
                                        </div>
                                        <span className="font-black text-amber-700">
                                            {Math.round(manager.totalFpts)} <span className="text-xs text-amber-600 font-bold">pts</span>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </section>

                {/* Positional Leaders (With Images!) */}
                <section>
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 border-b border-slate-200 pb-3">Positional Scoring Leaders</h3>
                        <div className="grid grid-cols-1 gap-3">
                            {topNFLPlayers.map((player) => (
                                <div key={player.name} className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between hover:border-blue-300 transition-colors group shadow-sm">
                                    <div className="flex items-center gap-4">
                                        
                                        {/* Light Mode Player Headshot */}
                                        <div className="relative">
                                            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-slate-100 group-hover:border-blue-400 shadow-sm transition-all bg-slate-100 flex items-center justify-center pt-2">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img src={player.image} alt={player.name} className="w-11 h-11 object-cover" />
                                            </div>
                                        </div>

                                        <div>
                                            <p className="font-bold text-slate-900">{player.name}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-[10px] font-black text-blue-600 uppercase tracking-wider">{player.position}</span>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">| {player.team}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-black text-lg text-slate-600 group-hover:text-blue-600 transition-colors">
                                            {player.points}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </div>

            {/* RIGHT COLUMN: Kingsley's Corner */}
            <div className="lg:col-span-1">
                <section id="kingsleys-corner" className="bg-slate-50 border-t-4 border-t-red-600 border border-slate-200 rounded-2xl overflow-hidden shadow-md sticky top-8">
                    <div className="p-6 bg-gradient-to-b from-white to-slate-50">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight italic">
                                Kingsley's Corner
                            </h2>
                            <span className="bg-red-600 text-white text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded animate-pulse shadow-sm">
                                Latest
                            </span>
                        </div>
                        
                        <div className="mb-6 rounded-xl overflow-hidden ring-1 ring-slate-200 shadow-sm">
                            <VideoPlayer videoId="O20xJkVpi90" />
                        </div>
                        
                        <div className="takes">
                            <h3 className="text-xs font-bold text-red-600 uppercase tracking-widest mb-4">The Hot Takes</h3>
                            <ul className="space-y-3">
                                {mockKingsleyTakes.map((take, index) => (
                                    <li key={index} className="pl-4 border-l-4 border-slate-200 py-1 hover:border-red-500 transition-colors">
                                        <p className="text-sm font-medium text-slate-700 italic">"{take}"</p>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-2">— Kingsley</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </section>
            </div>
            
        </div>
      </div>
    </main>
  );
}
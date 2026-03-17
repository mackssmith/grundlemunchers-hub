import Link from 'next/link';
import { getSleeperData, getAllSeasons } from '@/lib/sleeper';

export default async function LeaguePage({ params }: { params: Promise<{ league_id: string }> }) {
    // Unwrap the Next.js 15 URL Promise
    const resolvedParams = await params;
    const league_id = resolvedParams.league_id;
    
    // Fetch the specific league data
    const leagueDataMap = await getSleeperData([league_id], false);
    const leagueInfo = leagueDataMap[league_id];
    
    // Fetch the historical timeline for this league
    const lineage = await getAllSeasons(league_id);

    // If something goes wrong or the ID is fake, show a clean error screen
    if (!leagueInfo) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-900 font-sans">
                <div className="text-4xl mb-4">⚠️</div>
                <h1 className="text-2xl uppercase tracking-tight font-black">League Not Found</h1>
                <p className="text-sm mt-2 text-slate-500">We could not locate data for this specific league ID.</p>
                <Link href="/" className="mt-8 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors uppercase text-xs font-bold tracking-wider shadow-md">
                    Return to Hub
                </Link>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-500/30 pb-20">
            <div className="max-w-6xl mx-auto p-6 md:p-8 space-y-8">
                
                {/* --- NAVIGATION --- */}
                <nav className="pt-2">
                    <Link href="/" className="inline-flex items-center text-blue-600 hover:text-blue-800 text-xs font-bold uppercase tracking-widest transition-colors">
                        <span className="mr-2">&larr;</span> Return to Hub
                    </Link>
                </nav>

                {/* --- HEADER --- */}
                <header className="bg-white border-l-4 border-red-600 rounded-r-2xl shadow-sm p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-slate-100 rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>
                    <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter uppercase italic relative z-10">
                        {leagueInfo.name}
                    </h1>
                    <div className="flex items-center gap-4 mt-4 relative z-10">
                        <span className="bg-slate-100 border border-slate-200 text-slate-700 font-black tracking-widest uppercase text-[10px] px-3 py-1 rounded-md">
                            Season {leagueInfo.season}
                        </span>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                            
                        </span>
                    </div>
                </header>

                {/* --- MAIN GRID --- */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* LEFT COLUMN: The Standings */}
                    <div className="lg:col-span-2">
                        <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6 border-b border-slate-100 pb-3 flex items-center gap-2">
                                <span className="w-2 h-4 bg-blue-600 rounded-sm"></span>
                                Official Standings
                            </h2>
                            
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200">
                                            <th className="pb-3 pl-2 w-16">Rnk</th>
                                            <th className="pb-3">Manager</th>
                                            <th className="pb-3 text-center">Record</th>
                                            <th className="pb-3 text-right pr-4">Points</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {leagueInfo.standings.map((team: any, index: number) => {
                                            // Determine medal colors for top 3
                                            let rankColor = "text-slate-400";
                                            if (index === 0) { rankColor = "text-yellow-500"; }
                                            if (index === 1) { rankColor = "text-slate-400"; }
                                            if (index === 2) { rankColor = "text-amber-700"; }

                                            return (
                                                <tr key={team.roster_id} className="hover:bg-slate-50 transition-colors group">
                                                    <td className={`py-4 pl-2 font-black text-lg ${rankColor}`}>
                                                        {index + 1}
                                                    </td>
                                                    <td className="py-4">
                                                        <p className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors">{team.team}</p>
                                                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">
                                                            @{team.username}
                                                        </p>
                                                    </td>
                                                    <td className="py-4 text-center">
                                                        <span className="bg-slate-100 border border-slate-200 px-3 py-1 rounded-md text-xs font-bold text-slate-600 group-hover:border-blue-300 transition-colors">
                                                            {team.record}
                                                        </span>
                                                    </td>
                                                    <td className="py-4 text-right pr-4 font-black text-slate-800">
                                                        {Math.round(team.fpts * 100) / 100}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </div>

                    {/* RIGHT COLUMN: Champ & History */}
                    <div className="lg:col-span-1 space-y-8">
                        
                        {/* Reigning Champ Module */}
                        <section className="bg-gradient-to-br from-amber-50 to-white border border-amber-200 rounded-2xl p-6 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                            <div className="flex items-center justify-between mb-2 relative z-10">
                                <h2 className="text-[10px] font-black text-amber-700 uppercase tracking-widest border-b border-amber-200/50 pb-1 w-full flex justify-between">
                                    <span>Reigning Champ</span>
                                    <span className="text-lg grayscale group-hover:grayscale-0 transition-all opacity-80">🏆</span>
                                </h2>
                            </div>
                            <p className="text-2xl font-black text-slate-900 mt-3 relative z-10 group-hover:text-amber-700 transition-colors">
                                {leagueInfo.champ}
                            </p>
                        </section>

                        {/* Season Databanks (Time Machine) */}
                        <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 border-b border-slate-100 pb-3 flex items-center gap-2">
                                <span className="w-2 h-4 bg-red-600 rounded-sm"></span>
                                League History
                            </h2>
                            
                            <div className="flex flex-col gap-2">
                                {lineage.map((pastSeason) => {
                                    const isCurrentView = pastSeason.league_id === league_id;
                                    
                                    return (
                                        <Link 
                                            href={`/league/${pastSeason.league_id}`} 
                                            key={pastSeason.league_id}
                                            className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                                                isCurrentView 
                                                ? 'bg-blue-50 border-blue-200 shadow-sm' 
                                                : 'bg-slate-50 border-slate-200 hover:border-blue-400 hover:bg-white'
                                            }`}
                                        >
                                            <span className={`font-bold uppercase tracking-wider text-xs ${isCurrentView ? 'text-blue-700' : 'text-slate-600'}`}>
                                                {pastSeason.season} Season
                                            </span>
                                            {isCurrentView && (
                                                <span className="w-2 h-2 rounded-full bg-blue-600 shadow-sm"></span>
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        </section>

                    </div>
                </div>
            </div>
        </main>
    );
}
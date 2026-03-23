import Link from 'next/link';
import { getSleeperData, getAllSeasons, TARGET_LEAGUES } from '@/lib/sleeper';

export default async function LeaguePage({ params }: { params: Promise<{ league_id: string }> }) {
    // Unwrap the Next.js 15 URL Promise
    const resolvedParams = await params;
    const league_id = resolvedParams.league_id;
    
    // Fetch all active leagues for the top Navigation Bar
    const allLeagues = await getSleeperData(TARGET_LEAGUES);

    // 1. Fetch the exact requested season (Time Machine OFF - for the 0-0 standings)
    const leagueDataMap = await getSleeperData([league_id], false);
    const leagueInfo = leagueDataMap[league_id];

    // 2. Fetch the historical data (Time Machine ON - just for the Reigning Champ)
    const champDataMap = await getSleeperData([league_id], true);
    const reigningChampName = champDataMap[league_id]?.champ || "TBD";
    
    // Fetch the historical timeline for this league
    const lineage = await getAllSeasons(league_id);

    // If something goes wrong or the ID is fake, show a clean error screen
    if (!leagueInfo) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-900 font-sans">
                <h1 className="text-2xl tracking-tight font-light">League Not Found</h1>
                <p className="text-sm mt-2 text-slate-500 font-light">We could not locate data for this specific league ID.</p>
                <Link href="/" className="mt-8 bg-white border border-slate-200 text-slate-700 px-6 py-2 rounded-full hover:bg-slate-50 transition-colors uppercase text-[10px] font-bold tracking-widest shadow-sm">
                    Return to Hub
                </Link>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-500/30 pb-20">
            
            {/* --- 1. THE APP HEADER --- */}
            <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 px-4 md:px-8 py-4 flex items-center justify-between shadow-sm">
                <Link href="/" className="font-black text-2xl tracking-tighter uppercase italic text-slate-900 hover:opacity-80 transition-opacity">
                    Grundle<span className="text-blue-600">Munchers</span>
                </Link>
                
                {/* Dynamic Leagues Navigation */}
                <div className="hidden lg:flex items-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {Object.entries(allLeagues).map(([id, data]: [string, any]) => (
                        <Link 
                            href={`/league/${id}`} 
                            key={id} 
                            className={`transition-colors truncate max-w-[150px] ${id === league_id ? 'text-blue-600' : 'hover:text-blue-600'}`}
                        >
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
                
                {/* League Header Block (Cleaned up) */}
                <div className="mb-8 px-2">
                    <h1 className="text-4xl md:text-5xl font-light text-slate-900 tracking-tight">{leagueInfo.name}</h1>
                    <div className="flex items-center gap-3 mt-3">
                        <span className="bg-slate-200/50 text-slate-600 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-slate-200/50">
                            Season {leagueInfo.season}
                        </span>
                    </div>
                </div>

                {/* New 2-Column Layout (3 / 9 split) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    {/* LEFT RAIL: Champion & History (col-span-3) */}
                    <div className="lg:col-span-3 flex flex-col gap-6">
                        
                        {/* Compact Reigning Champ Widget */}
                        <div className="relative bg-[#0d131f] border border-slate-800/50 rounded-[32px] p-6 shadow-xl overflow-hidden group">
                            <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-32 h-32 bg-yellow-500/15 blur-[50px] rounded-full pointer-events-none transition-all duration-700 group-hover:bg-yellow-500/25"></div>
                            
                            <div className="relative z-10">
                                <h3 className="text-[10px] font-bold text-slate-400 tracking-widest uppercase mb-2">Reigning Champ</h3>
                                <p className="text-3xl font-light text-white tracking-tight drop-shadow-sm truncate">
                                    {reigningChampName}
                                </p>
                                <div className="mt-2 inline-flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/20 px-2.5 py-1 rounded-full text-[9px] font-medium text-yellow-500/90 uppercase tracking-widest">
                                    Title Holder
                                </div>
                            </div>
                        </div>

                        {/* League History */}
                        <div className="bg-white border border-slate-200 rounded-[32px] p-6">
                            <div className="flex items-center mb-6 px-2">
                                <h2 className="text-sm font-medium text-slate-500 tracking-wide uppercase">League History</h2>
                            </div>
                            
                            <div className="flex flex-col">
                                {lineage.map((pastSeason, index, array) => {
                                    const isCurrentView = pastSeason.league_id === league_id;
                                    return (
                                        <Link 
                                            href={`/league/${pastSeason.league_id}`} 
                                            key={pastSeason.league_id}
                                            className={`group flex items-center justify-between py-4 px-3 rounded-2xl transition-colors ${
                                                isCurrentView 
                                                ? 'bg-blue-50 text-blue-700 border border-blue-100/50' 
                                                : 'hover:bg-slate-50 text-slate-600 border border-transparent'
                                            } ${index !== array.length - 1 && !isCurrentView ? 'border-b-slate-100 rounded-none border-b' : ''}`}
                                        >
                                            <span className="font-medium tracking-tight text-base">
                                                {pastSeason.season} Season
                                            </span>
                                            
                                            {isCurrentView ? (
                                                <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-blue-600 bg-white px-2.5 py-1 rounded-full shadow-sm">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
                                                    Viewing
                                                </span>
                                            ) : (
                                                <span className="text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-transform">
                                                    &rarr;
                                                </span>
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* MAIN FEED: Expanded Official Standings (col-span-9) */}
                    <div className="lg:col-span-9">
                        <div className="bg-white border border-slate-200 rounded-[32px] overflow-hidden flex flex-col h-full">
                            <div className="p-8 pb-10">
                                <div className="flex items-center mb-8">
                                    <h2 className="text-sm font-medium text-slate-500 tracking-wide uppercase">Official Standings</h2>
                                </div>
                                
                                <ul className="space-y-2">
                                    {leagueInfo.standings.map((team: any, index: number) => {
                                        // Soft Bubble UI Rank Badges
                                        let badgeClass = "bg-slate-50 text-slate-400";
                                        if (index === 0) badgeClass = "bg-yellow-100 text-yellow-700";
                                        if (index === 1) badgeClass = "bg-slate-100 text-slate-600";
                                        if (index === 2) badgeClass = "bg-orange-50 text-orange-700";

                                        return (
                                            <li key={team.roster_id} className="flex justify-between items-center group/item hover:bg-slate-50 p-3 -mx-3 rounded-2xl transition-colors">
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-medium ${badgeClass}`}>
                                                        {index + 1}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-slate-900 text-lg tracking-tight group-hover/item:text-blue-600 transition-colors">
                                                            {team.team}
                                                        </p>
                                                        <p className="text-sm text-slate-400 font-light mt-0.5">
                                                            @{team.username}
                                                        </p>
                                                    </div>
                                                </div>
                                                
                                                <div className="flex items-center gap-8 pr-4">
                                                    <span className="hidden sm:inline-flex bg-white border border-slate-200 px-4 py-1.5 rounded-full text-xs font-medium text-slate-500 group-hover/item:border-blue-200 transition-colors shadow-sm">
                                                        {team.record}
                                                    </span>
                                                    <span className="font-light text-3xl text-slate-800 tracking-tighter w-20 text-right">
                                                        {Math.round(team.fpts * 100) / 100}
                                                    </span>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </main>
    );
}
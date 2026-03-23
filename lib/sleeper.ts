// --- YOUR APPROVED LEAGUES (Put the NEW Current Season IDs here!) ---
export const TARGET_LEAGUES = [
    '1315502793108238336', // Super League
    '1312669964519378944', // UEFA Conference League
    '1312112556642410496', // Gaffers
    '1312099671946047488', // Gaymeners
    '1266853912183312384', // Meme League
    '1265069213794435072' // Godly
];

// --- MOCK DATA FOR THE REST OF THE SITE ---
export const mockStats = { highest_scorer: "Calculating...", best_waiver: "TBD" };
export const mockKingsleyTakes = [
    "Drafting a kicker in the 8th round is actually a genius move.",
    "If you didn't draft a top-tier tight end, you're already playing for next year."
];

// --- 🚨 NEW HELPER: THE TIME MACHINE 🚨 ---
// Checks if a league has started. If it has 0 wins, it travels back in time to the previous season!
async function getActiveLeagueId(startLeagueId: string) {
    let currentId = startLeagueId;

    while (currentId) {
        const leagueRes = await fetch(`https://api.sleeper.app/v1/league/${currentId}`);
        const leagueInfo = await leagueRes.json();
        if (!leagueInfo) break;

        const rostersRes = await fetch(`https://api.sleeper.app/v1/league/${currentId}/rosters`);
        const rostersData = await rostersRes.json();

        let totalWins = 0;
        if (Array.isArray(rostersData)) {
            for (const roster of rostersData) {
                totalWins += (roster.settings?.wins || 0);
            }
        }

        // If games have been played, OR this is the inaugural season, we found our target!
        if (totalWins > 0 || !leagueInfo.previous_league_id) {
            return currentId;
        }

        // Otherwise, hop in the time machine and check last year
        currentId = leagueInfo.previous_league_id;
    }
    return startLeagueId; // Fallback
}

// --- THE LIVE SLEEPER API FUNCTION ---
export async function getSleeperData(leagueIds: string[], useTimeMachine: boolean = true) {
    const liveLeagues: Record<string, any> = {};

    for (const originalId of leagueIds) {
        // 1. Only use the Time Machine if the switch is turned ON
        const activeId = useTimeMachine ? await getActiveLeagueId(originalId) : originalId;

        // 2. Fetch the data using the active ID
        const leagueRes = await fetch(`https://api.sleeper.app/v1/league/${activeId}`);
        const leagueInfo = await leagueRes.json();
        if (!leagueInfo) continue;
            
        const leagueName = leagueInfo.name || 'Unknown League';
        const season = leagueInfo.season || 'Unknown Year'; 
        const previousLeagueId = leagueInfo.previous_league_id;
        
        const usersRes = await fetch(`https://api.sleeper.app/v1/league/${activeId}/users`);
        const usersData = await usersRes.json();
        
        const userMap: Record<string, { teamName: string, username: string }> = {};
        for (const u of usersData) {
            userMap[u.user_id] = {
                teamName: u.metadata?.team_name || u.display_name,
                username: u.display_name
            };
        }
            
        const rostersRes = await fetch(`https://api.sleeper.app/v1/league/${activeId}/rosters`);
        const rostersData = await rostersRes.json();
        
        const leagueStandings: any[] = [];
        
        for (const roster of rostersData) {
            const ownerId = roster.owner_id;
            if (!ownerId) continue; 
                
            const userInfo = userMap[ownerId] || { teamName: "Unknown Team", username: "unknown" };
            const settings = roster.settings;
            
            leagueStandings.push({
                roster_id: roster.roster_id, 
                team: userInfo.teamName,
                username: userInfo.username,
                wins: settings.wins || 0,
                losses: settings.losses || 0,
                ties: settings.ties || 0,
                fpts: settings.fpts || 0 
            });
        }
            
        const bracketRes = await fetch(`https://api.sleeper.app/v1/league/${activeId}/winners_bracket`);
        const bracketData = await bracketRes.json();
        
        const finalPlacements: Record<number, number> = {};
        if (Array.isArray(bracketData)) {
            for (const match of bracketData) {
                if (match.p === 1) {
                    if (match.w) finalPlacements[match.w] = 1; 
                    if (match.l) finalPlacements[match.l] = 2; 
                } else if (match.p === 3) {
                    if (match.w) finalPlacements[match.w] = 3; 
                    if (match.l) finalPlacements[match.l] = 4; 
                }
            }
        }
                    
        for (const team of leagueStandings) {
            team.final_rank = finalPlacements[team.roster_id] || 99;
        }
            
        leagueStandings.sort((a, b) => {
            if (a.final_rank !== b.final_rank) return a.final_rank - b.final_rank;
            if (b.wins !== a.wins) return b.wins - a.wins;
            return b.fpts - a.fpts;
        });
        
        for (let i = 0; i < leagueStandings.length; i++) {
            const team = leagueStandings[i];
            team.rank = i + 1;
            team.record = `${team.wins}-${team.losses}`;
            if (team.ties > 0) {
                team.record += `-${team.ties}`;
            }
        }

        const champName = leagueStandings.length > 0 ? leagueStandings[0].team : "TBD";

        // 3. We save it under the ORIGINAL ID so your dynamic Next.js routes don't break!
        liveLeagues[originalId] = {
            name: leagueName,
            season: season, 
            previous_league_id: previousLeagueId,
            champ: champName,
            standings: leagueStandings
        };
    }

    return liveLeagues;
}

// --- HISTORY FETCHING FUNCTION ---
export async function getAllSeasons(requestedLeagueId: string) {
    for (const rootId of TARGET_LEAGUES) {
        const lineage: any[] = [];
        let currentId = rootId;
        let foundTarget = false;

        while (currentId) {
            const res = await fetch(`https://api.sleeper.app/v1/league/${currentId}`);
            const info = await res.json();
            if (!info) break;

            lineage.push({ season: info.season, league_id: currentId });
            if (currentId === requestedLeagueId) foundTarget = true;
            currentId = info.previous_league_id;
        }

        if (foundTarget) return lineage;
    }

    const lineage: any[] = [];
    let currentId = requestedLeagueId;
    while (currentId) {
        const res = await fetch(`https://api.sleeper.app/v1/league/${currentId}`);
        const info = await res.json();
        if (!info) break;
        
        lineage.push({ season: info.season, league_id: currentId });
        currentId = info.previous_league_id;
    }
    return lineage;
}

// --- 🚨 NEW HELPER: ALL-TIME CAREER STATS 🚨 ---
export async function getAllTimeManagerStats() {
    const managerTotals: Record<string, { name: string, totalWins: number, totalFpts: number, leaguesPlayed: number }> = {};

    for (const rootId of TARGET_LEAGUES) {
        // Use our existing function to get the entire history of this specific league
        const lineage = await getAllSeasons(rootId);
        
        for (const { league_id } of lineage) {
            // Fetch the users for this specific historical season
            const usersRes = await fetch(`https://api.sleeper.app/v1/league/${league_id}/users`);
            const usersData = await usersRes.json();
            
            const userMap: Record<string, { teamName: string, username: string }> = {};
            if (Array.isArray(usersData)) {
                for (const u of usersData) {
                    userMap[u.user_id] = {
                        teamName: u.metadata?.team_name || u.display_name,
                        username: u.display_name
                    };
                }
            }

            // Fetch the rosters for this specific historical season
            const rostersRes = await fetch(`https://api.sleeper.app/v1/league/${league_id}/rosters`);
            const rostersData = await rostersRes.json();
            
            if (Array.isArray(rostersData)) {
                for (const roster of rostersData) {
                    const ownerId = roster.owner_id;
                    if (!ownerId) continue;

                    const userInfo = userMap[ownerId] || { teamName: "Unknown Team", username: "unknown" };
                    const username = userInfo.username ? userInfo.username.toLowerCase() : "unknown";

                    if (username === "unknown") continue;

                    // If they aren't in our ledger yet, add them
                    if (!managerTotals[username]) {
                        managerTotals[username] = {
                            name: `@${userInfo.username.toLowerCase()}`,
                            totalWins: 0,
                            totalFpts: 0,
                            leaguesPlayed: 0
                        };
                    }

                    // Add this historical season's stats to their grand total
                    managerTotals[username].totalWins += (roster.settings?.wins || 0);
                    managerTotals[username].totalFpts += (roster.settings?.fpts || 0);
                    managerTotals[username].leaguesPlayed += 1;
                }
            }
        }
    }

    // Sort by All-Time Points and grab the top 3
    return Object.values(managerTotals)
        .sort((a, b) => b.totalFpts - a.totalFpts)
        .slice(0, 3);
}

import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

const DATASET_PATH = path.join(process.cwd(), '../../DATASET/Indian_Premier_League_2022-03-26');

async function main() {
    console.log('Seeding database...');

    // 1. Seed Teams
    const teamsPath = path.join(DATASET_PATH, 'teams/teams.json');
    if (fs.existsSync(teamsPath)) {
        const teamsData = JSON.parse(fs.readFileSync(teamsPath, 'utf-8'));
        console.log(`Found ${teamsData.length} teams.`);

        for (const team of teamsData) {
            await prisma.team.upsert({
                where: { tid: team.tid },
                update: {},
                create: {
                    tid: team.tid,
                    title: team.title,
                    abbr: team.abbr,
                    alt_name: team.alt_name,
                    type: team.type,
                    thumb_url: team.thumb_url,
                    logo_url: team.logo_url,
                    country: team.country,
                    sex: team.sex,
                },
            });
        }
        console.log('Teams seeded.');
    }

    // 2. Pre-process Player Stats Files
    const statsPath = path.join(DATASET_PATH, 'player_career_stats');
    const statsMap = new Map<number, any>();
    if (fs.existsSync(statsPath)) {
        const files = fs.readdirSync(statsPath);
        console.log(`Scanning ${files.length} stats files...`);
        for (const file of files) {
            if (!file.endsWith('.json')) continue;
            // Filename format: Name_PID_stats.json. Extract PID.
            // Example: Virat_Kohli_119_stats.json
            const parts = file.split('_');
            // Iterate nicely to find the one that is a number
            const pidStr = parts.find(p => !isNaN(parseInt(p)) && p.length > 2); // PID usually > 2 digits
            if (pidStr) {
                const pid = parseInt(pidStr);
                statsMap.set(pid, file);
            }
        }
    }

    // 3. Seed Players from Squads
    const squadsPath = path.join(DATASET_PATH, 'squads/squads.json');
    if (fs.existsSync(squadsPath)) {
        const squadsData = JSON.parse(fs.readFileSync(squadsPath, 'utf-8'));
        console.log(`Found squads for ${squadsData.length} teams.`);

        for (const squad of squadsData) {
            const teamId = squad.team_id;

            for (const player of squad.players) {
                // Try to get stats
                let runs = 0;
                let wickets = 0;
                let matches = 0;

                if (statsMap.has(player.pid)) {
                    const sFile = statsMap.get(player.pid);
                    try {
                        const sContent = JSON.parse(fs.readFileSync(path.join(statsPath, sFile), 'utf-8'));
                        // We prefer T20 stats, or T20I
                        const t20 = sContent.batting?.t20 || sContent.batting?.t20i;
                        const t20Bowl = sContent.bowling?.t20 || sContent.bowling?.t20i;

                        if (t20) {
                            runs = t20.runs ? parseInt(t20.runs) : 0;
                            matches = t20.matches ? parseInt(t20.matches) : 0;
                        }
                        if (t20Bowl) {
                            wickets = t20Bowl.wickets ? parseInt(t20Bowl.wickets) : 0;
                        }
                    } catch (e) {
                        // ignore parse errors
                    }
                }

                // Determine Image (Placeholder if empty)
                // The dataset has some images, but mostly empty string in sample.
                // We can use a placeholder service or just leave it. 
                // The user said "with their images", but if dataset is empty, we can't invent real ones. 
                // We'll use what's there or a generic avatar.
                const img = player.thumb_url || player.logo_url || "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y";

                await prisma.player.upsert({
                    where: { pid: player.pid },
                    update: {
                        team_id: teamId, // Update team if moved
                        totalRuns: isNaN(runs) ? 0 : runs,
                        totalWickets: isNaN(wickets) ? 0 : wickets,
                        matchesPlayed: isNaN(matches) ? 0 : matches,
                    },
                    create: {
                        pid: player.pid,
                        name: player.title, // or player.first_name + ' ' + player.last_name
                        role: player.playing_role,
                        battingStyle: player.batting_style,
                        bowlingStyle: player.bowling_style,
                        country: player.country,
                        image_url: img,
                        team_id: teamId,
                        totalRuns: isNaN(runs) ? 0 : runs,
                        totalWickets: isNaN(wickets) ? 0 : wickets,
                        matchesPlayed: isNaN(matches) ? 0 : matches,
                    }
                });
            }
        }
        console.log('Players seeded.');
    }

    // 4. Seed Matches (Existing logic)
    const matchesPath = path.join(DATASET_PATH, 'matches/matches.json');
    if (fs.existsSync(matchesPath)) {
        const matchesData = JSON.parse(fs.readFileSync(matchesPath, 'utf-8'));
        console.log(`Found ${matchesData.length} matches.`);

        for (const match of matchesData) {
            await prisma.match.upsert({
                where: { match_id: match.match_id },
                update: {},
                create: {
                    match_id: match.match_id,
                    title: match.title,
                    short_title: match.short_title,
                    subtitle: match.subtitle,
                    match_number: match.match_number?.toString(),
                    format: match.format,
                    format_str: match.format_str,
                    status: match.status,
                    status_str: match.status_str,
                    status_note: match.status_note,
                    verified: match.verified,
                    pre_squad: match.pre_squad,
                    odds_available: match.odds_available,
                    game_state: match.game_state,
                    game_state_str: match.game_state_str,

                    date_start: new Date(match.date_start),
                    date_end: new Date(match.date_end),
                    timestamp_start: BigInt(match.timestamp_start),
                    timestamp_end: BigInt(match.timestamp_end),

                    venue: match.venue?.name,
                    location: match.venue?.location,
                    country: match.venue?.country,

                    umpires: match.umpires,
                    referee: match.referee,
                    result: match.result,
                    winning_team_id: match.winning_team_id,
                    win_margin: match.win_margin,

                    teamA_id: match.teama.team_id,
                    teamB_id: match.teamb.team_id,

                    scores_full_a: match.teama.scores_full,
                    scores_a: match.teama.scores,
                    overs_a: match.teama.overs,

                    scores_full_b: match.teamb.scores_full,
                    scores_b: match.teamb.scores,
                    overs_b: match.teamb.overs,

                    toss_text: match.toss?.text,
                    toss_winner_id: match.toss?.winner,
                    toss_decision: match.toss?.decision,
                }
            });
        }
        console.log('Matches seeded.');
    }

    // 5. Seed Standings
    const standingsPath = path.join(DATASET_PATH, 'standings/standings.json');
    if (fs.existsSync(standingsPath)) {
        const standingsRaw = JSON.parse(fs.readFileSync(standingsPath, 'utf-8'));
        const standingsList = standingsRaw.standings?.[0]?.standings || [];
        console.log(`Found ${standingsList.length} standing entries.`);

        for (const row of standingsList) {
            const tid = parseInt(row.team_id);
            if (isNaN(tid)) continue;

            // Use upsert appropriately or recreate
            // Since standings has no unique ID in schema other than autoincrement, we often deleteMany or use composite unique.
            // For simplicity in this dev task, we just create if not exists or let it duplicate if run multiple times?
            // To be safe, let's delete existing for this team first
            await prisma.standing.deleteMany({ where: { team_id: tid } });

            await prisma.standing.create({
                data: {
                    team_id: tid,
                    played: parseInt(row.played),
                    win: parseInt(row.win),
                    loss: parseInt(row.loss),
                    draw: parseInt(row.draw),
                    nr: parseInt(row.nr),
                    points: parseInt(row.points),
                    netrr: parseFloat(row.netrr),
                    overfor: parseFloat(row.overfor),
                    runfor: parseInt(row.runfor),
                    overagainst: parseFloat(row.overagainst),
                    runagainst: parseInt(row.runagainst),
                }
            });
        }
        console.log('Standings seeded.');
    }

}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

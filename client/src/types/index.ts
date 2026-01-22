export interface Player {
    id: number;
    pid: number;
    name: string;
    role: string;
    battingStyle?: string;
    bowlingStyle?: string;
    country?: string;
    image_url?: string;
    totalRuns: number;
    totalWickets: number;
    matchesPlayed: number;
    team_id: number;
}

export interface Team {
    tid: number;
    title: string;
    abbr: string;
    logo_url: string;
    thumb_url: string;
    players?: Player[];
}

export interface Match {
    id: number;
    match_id: number;
    title: string;
    short_title: string;
    match_number: string;
    date_start: string;
    venue: string;
    result: string;
    toss_text: string;
    teamA: Team;
    teamB: Team;
    scores_full_a: string;
    scores_full_b: string;
}

export interface Standing {
    id: number;
    team: Team;
    played: number;
    win: number;
    loss: number;
    points: number;
    netrr: number;
}

export interface WinStat {
    teamName: string;
    wins: number;
}

export interface VenueStat {
    venue: string;
    matches: number;
}

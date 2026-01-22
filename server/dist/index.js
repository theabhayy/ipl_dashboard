"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const client_1 = require("@prisma/client");
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const yamljs_1 = __importDefault(require("yamljs"));
const path_1 = __importDefault(require("path"));
const app = (0, express_1.default)();
const prisma = new client_1.PrismaClient();
const PORT = process.env.PORT || 3000;
// Handle BigInt serialization
BigInt.prototype.toJSON = function () {
    return this.toString();
};
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Load swagger
const swaggerDocument = yamljs_1.default.load(path_1.default.join(__dirname, '../swagger.yaml'));
app.use('/api-docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swaggerDocument));
// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});
// --- API Routes ---
// 1. Teams
app.get('/api/teams', async (req, res) => {
    try {
        const teams = await prisma.team.findMany({
            orderBy: { title: 'asc' }
        });
        res.json(teams);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch teams' });
    }
});
app.get('/api/teams/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const team = await prisma.team.findUnique({
            where: { tid: Number(id) },
            include: {
                players: {
                    orderBy: { role: 'asc' }
                }
            }
        });
        if (!team)
            return res.status(404).json({ error: 'Team not found' });
        res.json(team);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch team' });
    }
});
// 2. Matches
app.get('/api/matches', async (req, res) => {
    const { page = 1, limit = 20, teamId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const whereClause = {};
    if (teamId) {
        whereClause.OR = [
            { teamA_id: Number(teamId) },
            { teamB_id: Number(teamId) }
        ];
    }
    try {
        const matches = await prisma.match.findMany({
            where: whereClause,
            skip,
            take: Number(limit),
            orderBy: { date_start: 'desc' },
            include: {
                teamA: { select: { title: true, abbr: true, logo_url: true } },
                teamB: { select: { title: true, abbr: true, logo_url: true } }
            }
        });
        const total = await prisma.match.count({ where: whereClause });
        res.json({
            data: matches,
            pagination: {
                total,
                page: Number(page),
                limit: Number(limit),
                totalPages: Math.ceil(total / Number(limit))
            }
        });
    }
    catch (error) {
        console.error('Error fetching matches:', error);
        res.status(500).json({ error: 'Failed to fetch matches' });
    }
});
// 3. Standings
app.get('/api/standings', async (req, res) => {
    try {
        const standings = await prisma.standing.findMany({
            orderBy: { points: 'desc' },
            include: {
                team: { select: { title: true, abbr: true, logo_url: true } }
            }
        });
        // Secondary sort by Net RR if points equal (need to handle in js or complex query, prisma sort basic)
        // Actually standard is Points DESC, then NetRR DESC.
        // Prisma allows multiple OrderBy
        // Let's refetch with multi-sort
        const sortedStandings = await prisma.standing.findMany({
            orderBy: [
                { points: 'desc' },
                { netrr: 'desc' }
            ],
            include: {
                team: { select: { title: true, abbr: true, logo_url: true } }
            }
        });
        res.json(sortedStandings);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch standings' });
    }
});
// Stats (Wins Distribution)
app.get('/api/stats/wins', async (req, res) => {
    try {
        // Aggregate wins
        // Since we don't have a direct "winner" relation except ID, we can group by winning_team_id
        const wins = await prisma.match.groupBy({
            by: ['winning_team_id'],
            _count: {
                winning_team_id: true
            },
            where: {
                winning_team_id: { not: null }
            }
        });
        // We need team names.
        // Fetch all teams to map IDs
        const teams = await prisma.team.findMany();
        const teamMap = new Map(teams.map(t => [t.tid, t]));
        const result = wins.map(w => ({
            teamId: w.winning_team_id,
            teamName: teamMap.get(w.winning_team_id)?.title || 'Unknown',
            wins: w._count.winning_team_id
        }));
        res.json(result);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});
// Stats (Venue Distribution)
app.get('/api/stats/venues', async (req, res) => {
    try {
        const venues = await prisma.match.groupBy({
            by: ['venue'],
            _count: {
                venue: true
            }
        });
        res.json(venues.map(v => ({ venue: v.venue, matches: v._count.venue })));
    }
    catch (e) {
        res.status(500).json({ error: 'Failed to fetch venue stats' });
    }
});
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Swagger docs at http://localhost:${PORT}/api-docs`);
});

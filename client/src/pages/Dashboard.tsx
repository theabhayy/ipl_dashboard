import { useEffect, useState } from 'react';
import { fetchStandings, fetchWinStats, fetchVenueStats } from '../api';
import type { Standing, WinStat, VenueStat } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Trophy, MapPin } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#a855f7', '#ec4899', '#ef4444', '#f97316', '#eab308', '#84cc16'];

export const Dashboard = () => {
    const [standings, setStandings] = useState<Standing[]>([]);
    const [winStats, setWinStats] = useState<WinStat[]>([]);
    const [venueStats, setVenueStats] = useState<VenueStat[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            fetchStandings(),
            fetchWinStats(),
            fetchVenueStats()
        ]).then(([standingsRes, winsRes, venuesRes]) => {
            setStandings(standingsRes);
            setWinStats(winsRes);
            setVenueStats(venuesRes.slice(0, 5)); // Top 5 venues
            setLoading(false);
        });
    }, []);

    if (loading) return <div className="text-center p-10 animate-pulse">Loading Dashboard...</div>;

    return (
        <div className="space-y-8">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-white">IPL 2022 Overview</h1>
                <p className="text-gray-400">Season Insights and Analytics</p>
            </header>

            {/* Charts Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-card p-6 rounded-xl border border-gray-800 shadow-lg">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <Trophy className="text-yellow-500" /> Wins Distribution
                    </h2>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={winStats}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="wins"
                                    nameKey="teamName"
                                >
                                    {winStats.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-card p-6 rounded-xl border border-gray-800 shadow-lg">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <MapPin className="text-blue-500" /> Matches per Venue
                    </h2>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={venueStats} layout="vertical">
                                <XAxis type="number" hide />
                                <YAxis dataKey="venue" type="category" width={150} tick={{ fill: '#9ca3af', fontSize: 12 }} interval={0} />
                                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }} />
                                <Bar dataKey="matches" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Standings Table */}
            <div className="bg-card rounded-xl border border-gray-800 shadow-lg overflow-hidden">
                <div className="p-6 border-b border-gray-800">
                    <h2 className="text-xl font-semibold">Points Table</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-800 text-gray-400">
                            <tr>
                                <th className="p-4">Team</th>
                                <th className="p-4 text-center">Played</th>
                                <th className="p-4 text-center">Won</th>
                                <th className="p-4 text-center">Lost</th>
                                <th className="p-4 text-center">Net RR</th>
                                <th className="p-4 text-center font-bold">Points</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {standings.map((team, index) => (
                                <tr key={team.id} className="hover:bg-gray-800/50 transition-colors">
                                    <td className="p-4 flex items-center gap-3">
                                        <span className="text-gray-500 font-mono w-6">{index + 1}</span>
                                        <img src={team.team.logo_url} alt={team.team.abbr} className="w-8 h-8 object-contain" />
                                        <span className="font-medium">{team.team.title}</span>
                                    </td>
                                    <td className="p-4 text-center text-gray-400">{team.played}</td>
                                    <td className="p-4 text-center text-green-400 font-medium">{team.win}</td>
                                    <td className="p-4 text-center text-red-400 font-medium">{team.loss}</td>
                                    <td className="p-4 text-center text-gray-400">{team.netrr}</td>
                                    <td className="p-4 text-center font-bold text-lg">{team.points}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

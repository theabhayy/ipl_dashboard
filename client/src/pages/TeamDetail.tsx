
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchTeam } from '../api';
import type { Team } from '../types'; // Type-only import
import { User, AlertCircle, ArrowLeft } from 'lucide-react';

const TeamDetail = () => {
    const { id } = useParams<{ id: string }>();
    const [team, setTeam] = useState<Team | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadTeam = async () => {
            try {
                if (!id) return;
                const data = await fetchTeam(Number(id));
                setTeam(data);
            } catch (err) {
                console.error(err);
                setError('Failed to load team details.');
            } finally {
                setLoading(false);
            }
        };

        loadTeam();
    }, [id]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    if (error || !team) {
        return (
            <div className="flex flex-col items-center justify-center h-96 text-red-400">
                <AlertCircle size={48} className="mb-4 text-red-500" />
                <p className="text-xl font-semibold">{error || 'Team not found'}</p>
                <Link to="/teams" className="mt-4 text-blue-400 hover:underline">
                    Back to Teams
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in">
            <Link to="/teams" className="inline-flex items-center text-gray-400 hover:text-white mb-4 transition-colors">
                <ArrowLeft size={20} className="mr-2" />
                Back to Teams
            </Link>

            {/* Team Header */}
            <div className="bg-gray-800 rounded-xl p-8 flex flex-col md:flex-row items-center md:items-start md:space-x-8 shadow-lg border border-gray-700">
                <img
                    src={team.logo_url}
                    alt={team.title}
                    className="w-32 h-32 md:w-40 md:h-40 object-contain bg-white rounded-full p-2 mb-4 md:mb-0 shadow-md"
                />
                <div className="text-center md:text-left">
                    <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
                        {team.title}
                    </h1>
                    <p className="text-2xl text-gray-400 mt-2 font-mono">{team.abbr}</p>
                </div>
            </div>

            {/* Players Grid */}
            <div>
                <h2 className="text-2xl font-bold mb-6 flex items-center">
                    <User className="mr-2 text-emerald-500" />
                    Squad ({team.players?.length || 0})
                </h2>

                {!team.players || team.players.length === 0 ? (
                    <div className="text-gray-500 italic">No players found for this team.</div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {team.players.map((player) => (
                            <div key={player.pid} className="bg-gray-800 rounded-lg overflow-hidden shadow-lg border border-gray-700 hover:border-emerald-500/50 transition-all hover:shadow-emerald-500/10 group">
                                <div className="h-48 overflow-hidden bg-gray-900 relative">
                                    <img
                                        src={player.image_url}
                                        alt={player.name}
                                        className="w-full h-full object-cover object-top opacity-90 group-hover:opacity-100 transition-opacity group-hover:scale-105 duration-300"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y';
                                        }}
                                    />
                                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 pt-12">
                                        <h3 className="text-xl font-bold text-white truncate">{player.name}</h3>
                                        <p className="text-emerald-400 text-sm font-medium uppercase tracking-wider">{player.role}</p>
                                    </div>
                                </div>
                                <div className="p-4 grid grid-cols-2 gap-4 bg-gray-600/5">
                                    <div className="text-center">
                                        <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Runs</p>
                                        <p className="text-lg font-bold text-white font-mono">{player.totalRuns}</p>
                                    </div>
                                    <div className="text-center border-l border-gray-700">
                                        <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Wickets</p>
                                        <p className="text-lg font-bold text-white font-mono">{player.totalWickets}</p>
                                    </div>
                                </div>
                                <div className="px-4 py-2 text-xs text-center text-gray-500 border-t border-gray-700 bg-gray-900/30">
                                    Matches: {player.matchesPlayed}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TeamDetail;

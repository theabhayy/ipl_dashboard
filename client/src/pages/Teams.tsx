import { useEffect, useState } from 'react';
import { fetchTeams } from '../api';
import type { Team } from '../types';
import { Link } from 'react-router-dom';

export const Teams = () => {
    const [teams, setTeams] = useState<Team[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTeams().then(data => {
            setTeams(data);
            setLoading(false);
        });
    }, []);

    if (loading) return <div className="p-10">Loading Teams...</div>;

    return (
        <div>
            <h1 className="text-3xl font-bold mb-8">Teams</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {teams.map(team => (
                    <Link to={`/teams/${team.tid}`} key={team.tid} className="bg-card p-6 rounded-xl border border-gray-800 hover:border-blue-500 transition-all hover:scale-105 cursor-pointer group block">
                        <div className="h-32 flex items-center justify-center mb-4">
                            <img src={team.logo_url} alt={team.title} className="max-h-full max-w-full drop-shadow-md group-hover:scale-110 transition-transform" />
                        </div>
                        <h3 className="text-lg font-bold text-center">{team.title}</h3>
                        <p className="text-center text-gray-500 text-sm mt-1">{team.abbr}</p>
                    </Link>
                ))}
            </div>
        </div>
    );
};

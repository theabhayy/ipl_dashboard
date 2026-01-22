import { useEffect, useState } from 'react';
import { fetchMatches } from '../api';
import type { Match } from '../types';

export const Matches = () => {
    const [matches, setMatches] = useState<Match[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(true);

    useEffect(() => {
        setLoading(true);
        setError(null);
        fetchMatches(page)
            .then(res => {
                setMatches(res.data);
                setHasMore(page < res.pagination.totalPages);
            })
            .catch(err => {
                console.error(err);
                setError('Failed to load matches.');
            })
            .finally(() => {
                setLoading(false);
            });
    }, [page]);

    if (loading && matches.length === 0) {
        return <div className="p-10 text-center">Loading Matches...</div>;
    }

    if (error) {
        return <div className="p-10 text-center text-red-400">{error}</div>;
    }

    return (
        <div className="max-w-4xl mx-auto animate-fade-in">
            <h1 className="text-3xl font-bold mb-8">Match Results</h1>

            <div className="space-y-4">
                {matches.map(match => (
                    <div key={match.match_id} className="bg-card p-6 pt-10 rounded-xl border border-gray-800 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-gray-700 transition-colors relative overflow-hidden">
                        <div className="absolute top-0 left-0 bg-gray-800/80 backdrop-blur px-4 py-1 text-xs font-mono text-gray-400 rounded-br-xl border-b border-r border-gray-700">
                            Match {match.match_number}
                        </div>

                        {/* Team A */}
                        <div className="flex-1 text-center md:text-right flex flex-col items-center md:items-end">
                            <div className="flex items-center gap-3 mb-2 md:flex-row-reverse">
                                <img src={match.teamA.logo_url} alt={match.teamA.title} className="w-12 h-12 object-contain" />
                                <span className="font-bold text-lg hidden md:block">{match.teamA.title}</span>
                                <span className="font-bold text-lg md:hidden">{match.teamA.abbr}</span>
                            </div>
                            <div className="text-2xl font-mono font-bold text-blue-400">{match.scores_full_a?.split('(')[0] || 'N/A'}</div>
                            <div className="text-sm text-gray-500">{match.scores_full_a?.split('(')[1]?.replace(')', '') || ''}</div>
                        </div>

                        {/* VS Indicator */}
                        <div className="flex flex-col items-center min-w-[140px]">
                            <span className="text-gray-500 text-xs uppercase tracking-widest mb-1">{new Date(match.date_start).toLocaleDateString()}</span>
                            <div className="bg-gray-800 px-3 py-1 rounded-full text-xs font-bold mb-2">VS</div>
                            <span className="text-xs text-center text-gray-400 max-w-[150px] mb-2">{match.venue}</span>
                            <div className="text-xs text-emerald-400 font-medium text-center">{match.result}</div>
                            <div className="text-[10px] text-gray-500 text-center mt-2 italic max-w-[120px] leading-tight">
                                {match.toss_text}
                            </div>
                        </div>

                        {/* Team B */}
                        <div className="flex-1 text-center md:text-left flex flex-col items-center md:items-start">
                            <div className="flex items-center gap-3 mb-2">
                                <img src={match.teamB.logo_url} alt={match.teamB.title} className="w-12 h-12 object-contain" />
                                <span className="font-bold text-lg hidden md:block">{match.teamB.title}</span>
                                <span className="font-bold text-lg md:hidden">{match.teamB.abbr}</span>
                            </div>
                            <div className="text-2xl font-mono font-bold text-blue-400">{match.scores_full_b?.split('(')[0] || 'N/A'}</div>
                            <div className="text-sm text-gray-500">{match.scores_full_b?.split('(')[1]?.replace(')', '') || ''}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Pagination Controls */}
            <div className="flex justify-center gap-4 mt-8">
                <button
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                    className="px-6 py-2 bg-gray-800 rounded-lg disabled:opacity-50 hover:bg-gray-700 transition-colors"
                >
                    Previous
                </button>
                <span className="py-2 text-gray-400">Page {page}</span>
                <button
                    disabled={!hasMore}
                    onClick={() => setPage(p => p + 1)}
                    className="px-6 py-2 bg-blue-600 rounded-lg disabled:opacity-50 hover:bg-blue-700 transition-colors"
                >
                    Next
                </button>
            </div>
        </div>
    );
};

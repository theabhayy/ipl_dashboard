import axios from 'axios';
import type { Team, Match, Standing, WinStat, VenueStat } from './types';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
});

export const fetchTeams = () => api.get<Team[]>('/teams').then(res => res.data);
export const fetchTeam = (id: number) => api.get<Team>(`/teams/${id}`).then(res => res.data);
export const fetchMatches = (page = 1, teamId?: number) => api.get<{ data: Match[], pagination: any }>('/matches', { params: { page, teamId } }).then(res => res.data);
export const fetchStandings = () => api.get<Standing[]>('/standings').then(res => res.data);
export const fetchWinStats = () => api.get<WinStat[]>('/stats/wins').then(res => res.data);
export const fetchVenueStats = () => api.get<VenueStat[]>('/stats/venues').then(res => res.data);

import { Link, Outlet } from 'react-router-dom';
import { BarChart3, Users, Calendar } from 'lucide-react';

const Navbar = () => {
    return (
        <nav className="bg-card border-b border-gray-800 p-4 sticky top-0 z-50">
            <div className="container mx-auto flex justify-between items-center">
                <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-orange-400 bg-clip-text text-transparent">
                    IPL Dashboard
                </Link>
                <div className="flex gap-6 text-gray-300">
                    <Link to="/" className="flex items-center gap-2 hover:text-white transition-colors">
                        <BarChart3 size={18} /> Dashboard
                    </Link>
                    <Link to="/matches" className="flex items-center gap-2 hover:text-white transition-colors">
                        <Calendar size={18} /> Matches
                    </Link>
                    <Link to="/teams" className="flex items-center gap-2 hover:text-white transition-colors">
                        <Users size={18} /> Teams
                    </Link>
                </div>
            </div>
        </nav>
    );
};

export const Layout = () => {
    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
            <Navbar />
            <main className="container mx-auto p-6">
                <Outlet />
            </main>
        </div>
    );
};

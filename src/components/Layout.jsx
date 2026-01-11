import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    PlusCircle,
    MinusCircle,
    History,
    PieChart,
    AlertTriangle,
    TrendingUp,
    Globe,
    Target,
    User
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/add-income', icon: PlusCircle, label: 'Add Income' },
    { path: '/add-expense', icon: MinusCircle, label: 'Add Expense' },
    { path: '/history', icon: History, label: 'Transaction History' },
    { path: '/budget', icon: PieChart, label: 'Budget Analysis' },
    { path: '/risk', icon: AlertTriangle, label: 'Risk Assessment' },
    { path: '/advisor', icon: TrendingUp, label: 'Investment Advisor' },
    { path: '/market', icon: Globe, label: 'Market Watch' },
    { path: '/goals', icon: Target, label: 'Savings Goals' },
    { path: '/profile', icon: User, label: 'Profile & Settings' },
];

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export default function Layout() {
    const location = useLocation();

    return (
        <div className="flex h-screen bg-background text-white overflow-hidden font-sans">
            {/* Sidebar */}
            <aside className="w-64 border-r border-zinc-800 flex flex-col bg-surface">
                <div className="p-6 border-b border-zinc-800 flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                        <TrendingUp size={20} className="text-white" />
                    </div>
                    <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                        FutureVest
                    </h1>
                </div>

                <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) => cn(
                                    "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group",
                                    isActive
                                        ? "bg-primary/10 text-primary font-medium"
                                        : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                                )}
                            >
                                <Icon size={20} className={cn(
                                    isActive ? "text-primary" : "text-zinc-500 group-hover:text-white"
                                )} />
                                {item.label}
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-zinc-800 text-xs text-zinc-500 text-center">
                    &copy; 2024 FutureVest
                </div >
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto bg-background p-8">
                <Outlet />
            </main>
        </div>
    );
}

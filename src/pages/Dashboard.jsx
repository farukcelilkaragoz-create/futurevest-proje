import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { ArrowUpCircle, ArrowDownCircle, Wallet } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ income: 0, expense: 0, balance: 0 });
    const [data, setData] = useState([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data: transactions, error } = await supabase
                .from('transactions')
                .select('*')
                .eq('user_id', user.id)
                .order('date', { ascending: true });

            if (error) throw error;

            let inc = 0, exp = 0;
            // Process data for charts
            const chartDataMap = {};

            transactions?.forEach(t => {
                const val = parseFloat(t.amount);
                if (t.type === 'income') inc += val;
                else exp += val;

                // Group by date for chart (simplified)
                const d = t.date;
                if (!chartDataMap[d]) chartDataMap[d] = { date: d, income: 0, expense: 0 };
                if (t.type === 'income') chartDataMap[d].income += val;
                else chartDataMap[d].expense += val;
            });

            setStats({ income: inc, expense: exp, balance: inc - exp });
            setData(Object.values(chartDataMap).sort((a, b) => new Date(a.date) - new Date(b.date)).slice(-7)); // Last 7 days/entries
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="text-center p-10">Loading Dashboard...</div>;

    return (
        <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold mb-8">Financial Overview</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-surface p-6 rounded-2xl border border-zinc-800 flex items-center justify-between">
                    <div>
                        <p className="text-zinc-400 text-sm font-medium mb-1">Total Balance</p>
                        <h3 className="text-3xl font-bold text-white">${stats.balance.toFixed(2)}</h3>
                    </div>
                    <div className="w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center">
                        <Wallet className="text-blue-500" size={24} />
                    </div>
                </div>

                <div className="bg-surface p-6 rounded-2xl border border-zinc-800 flex items-center justify-between">
                    <div>
                        <p className="text-zinc-400 text-sm font-medium mb-1">Total Income</p>
                        <h3 className="text-3xl font-bold text-primary">+${stats.income.toFixed(2)}</h3>
                    </div>
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <ArrowUpCircle className="text-primary" size={24} />
                    </div>
                </div>

                <div className="bg-surface p-6 rounded-2xl border border-zinc-800 flex items-center justify-between">
                    <div>
                        <p className="text-zinc-400 text-sm font-medium mb-1">Total Expenses</p>
                        <h3 className="text-3xl font-bold text-danger">-${stats.expense.toFixed(2)}</h3>
                    </div>
                    <div className="w-12 h-12 bg-danger/10 rounded-full flex items-center justify-center">
                        <ArrowDownCircle className="text-danger" size={24} />
                    </div>
                </div>
            </div>

            <div className="bg-surface p-6 rounded-2xl border border-zinc-800 h-[400px]">
                <h3 className="text-xl font-bold mb-6">Activity Overview</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                        <XAxis dataKey="date" stroke="#71717a" />
                        <YAxis stroke="#71717a" />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                            itemStyle={{ color: '#fff' }}
                        />
                        <Bar dataKey="income" fill="#10b981" name="Income" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="expense" fill="#ef4444" name="Expense" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

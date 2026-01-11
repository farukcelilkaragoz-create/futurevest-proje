import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

export default function BudgetAnalysis() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchExpenses();
    }, []);

    const fetchExpenses = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            const { data: transactions, error } = await supabase
                .from('transactions')
                .select('*')
                .eq('user_id', user.id)
                .eq('type', 'expense');

            if (error) throw error;

            // Group by category
            const categoryMap = {};
            transactions.forEach(t => {
                const cat = t.category;
                const amount = parseFloat(t.amount);
                if (!categoryMap[cat]) categoryMap[cat] = 0;
                categoryMap[cat] += amount;
            });

            const chartData = Object.keys(categoryMap).map(key => ({
                name: key,
                value: categoryMap[key]
            })).filter(item => item.value > 0);

            setData(chartData);
        } catch (error) {
            console.error('Error fetching budget data:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-8">Budget Breakdown</h2>

            <div className="bg-surface rounded-2xl border border-zinc-800 p-8 h-[500px] flex flex-col items-center justify-center">
                {loading ? (
                    <p>Loading analysis...</p>
                ) : data.length === 0 ? (
                    <p className="text-zinc-500">No expense data to analyze.</p>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                outerRadius={160}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                                itemStyle={{ color: '#fff' }}
                                formatter={(value) => `$${value.toFixed(2)}`}
                            />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
}

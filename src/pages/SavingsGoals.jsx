import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Target, Plus, Trash2 } from 'lucide-react';

export default function SavingsGoals() {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ name: '', target: '', current: '' });

    useEffect(() => {
        fetchGoals();
    }, []);

    const fetchGoals = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            const { data, error } = await supabase.from('goals').select('*').eq('user_id', user.id);
            if (error) throw error;
            setGoals(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { data: { user } } = await supabase.auth.getUser();
            const { data, error } = await supabase.from('goals').insert({
                user_id: user.id,
                name: formData.name,
                target_amount: parseFloat(formData.target),
                current_amount: parseFloat(formData.current) || 0
            }).select().single();

            if (error) throw error;
            setGoals([...goals, data]);
            setShowForm(false);
            setFormData({ name: '', target: '', current: '' });
        } catch (err) {
            alert('Error creating goal');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this goal?')) return;
        try {
            await supabase.from('goals').delete().eq('id', id);
            setGoals(goals.filter(g => g.id !== id));
        } catch (err) { alert('Error deleting goal'); }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold">Savings Goals</h2>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center gap-2 bg-primary hover:bg-emerald-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                    <Plus size={18} /> New Goal
                </button>
            </div>

            {showForm && (
                <div className="bg-surface p-6 rounded-2xl border border-zinc-800 mb-8 animate-in fade-in slide-in-from-top-4">
                    <form onSubmit={handleSubmit} className="flex gap-4 items-end flex-wrap">
                        <div className="flex-1 min-w-[200px]">
                            <label className="block text-sm text-zinc-400 mb-1">Goal Name</label>
                            <input
                                required
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                                placeholder="e.g. New Phone"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                        <div className="w-32">
                            <label className="block text-sm text-zinc-400 mb-1">Target ($)</label>
                            <input
                                type="number" required
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                                value={formData.target}
                                onChange={e => setFormData({ ...formData, target: e.target.value })}
                            />
                        </div>
                        <div className="w-32">
                            <label className="block text-sm text-zinc-400 mb-1">Current ($)</label>
                            <input
                                type="number"
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                                value={formData.current}
                                onChange={e => setFormData({ ...formData, current: e.target.value })}
                            />
                        </div>
                        <button type="submit" className="bg-white text-black font-bold px-6 py-2 rounded-lg hover:bg-zinc-200">
                            Save
                        </button>
                    </form>
                </div>
            )}

            <div className="grid gap-6">
                {goals.map(goal => {
                    const percent = Math.min((goal.current_amount / goal.target_amount) * 100, 100);
                    return (
                        <div key={goal.id} className="bg-surface p-6 rounded-2xl border border-zinc-800">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-3 bg-zinc-800 rounded-lg text-zinc-400">
                                        <Target size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold">{goal.name}</h3>
                                        <p className="text-zinc-400 text-sm">
                                            ${parseFloat(goal.current_amount).toLocaleString()} / ${parseFloat(goal.target_amount).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                <button onClick={() => handleDelete(goal.id)} className="text-zinc-600 hover:text-danger">
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            <div className="h-3 bg-zinc-900 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-1000"
                                    style={{ width: `${percent}%` }}
                                />
                            </div>
                            <div className="mt-2 text-right text-sm font-medium text-emerald-400">
                                {percent.toFixed(1)}% Completed
                            </div>
                        </div>
                    );
                })}
                {!loading && goals.length === 0 && !showForm && (
                    <div className="text-center py-10 text-zinc-500">No goals set yet. Add one to get started!</div>
                )}
            </div>
        </div>
    );
}

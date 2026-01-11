import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Link } from 'react-router-dom';
import { TrendingUp, ShieldCheck, Zap } from 'lucide-react';

export default function InvestmentAdvisor() {
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState(null);
    const [balance, setBalance] = useState(0);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();

            // Fetch Profile
            const { data: profileMsg } = await supabase.from('profiles').select('risk_tolerance').eq('id', user.id).single();
            setProfile(profileMsg);

            // Fetch Balance
            const { data: transactions } = await supabase.from('transactions').select('*').eq('user_id', user.id);
            let inc = 0, exp = 0;
            transactions?.forEach(t => {
                if (t.type === 'income') inc += parseFloat(t.amount);
                else exp += parseFloat(t.amount);
            });
            setBalance(inc - exp);

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const getRecommendation = (risk) => {
        if (risk === 'Conservative') {
            return {
                title: "Safe Haven Strategy",
                icon: ShieldCheck,
                color: "text-blue-500",
                desc: "Focus on capital preservation with minimal volatility.",
                allocation: [
                    { asset: "Gold", percent: 40 },
                    { asset: "Bonds / Bills", percent: 40 },
                    { asset: "Blue Chip Stocks", percent: 20 },
                ],
                action: "Buy Gold and Government Bonds."
            };
        } else if (risk === 'Aggressive') {
            return {
                title: "Growth Maximizer",
                icon: Zap,
                color: "text-accent",
                desc: "High risk, high reward. Focus on emerging markets and tech.",
                allocation: [
                    { asset: "Growth Stocks (Tech)", percent: 50 },
                    { asset: "Crypto / Alt", percent: 20 },
                    { asset: "BIST100", percent: 30 },
                ],
                action: "Consider ASELSAN, THYAO, and Bitcoin."
            };
        } else {
            // Moderate
            return {
                title: "Balanced Portfolio",
                icon: TrendingUp,
                color: "text-primary",
                desc: "A mix of growth and stability.",
                allocation: [
                    { asset: "Index Funds", percent: 50 },
                    { asset: "Bonds", percent: 30 },
                    { asset: "Gold", percent: 20 },
                ],
                action: "Diversify with ETFs and stable stocks."
            };
        }
    };

    if (loading) return <div className="p-10 text-center">Loading Advisor...</div>;

    if (!profile?.risk_tolerance) {
        return (
            <div className="text-center py-20">
                <h2 className="text-2xl font-bold mb-4">Risk Profile Needed</h2>
                <p className="text-zinc-400 mb-8">We need to know your investor type before making recommendations.</p>
                <Link to="/risk" className="bg-primary px-6 py-3 rounded-xl text-white font-medium hover:bg-emerald-600 transition-colors">
                    Take Risk Assessment
                </Link>
            </div>
        );
    }

    const rec = getRecommendation(profile.risk_tolerance);
    const RecIcon = rec.icon;

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-10">
                <h1 className="text-3xl font-bold mb-2">AI Investment Advisor</h1>
                <p className="text-zinc-400">Based on your <span className="text-white font-bold">{profile.risk_tolerance}</span> profile and net balance of <span className="text-white font-bold">${balance.toFixed(2)}</span></p>
            </div>

            <div className="bg-surface rounded-2xl border border-zinc-800 overflow-hidden">
                <div className="p-8 border-b border-zinc-800 flex items-start justify-between">
                    <div>
                        <h2 className={`text-2xl font-bold flex items-center gap-3 ${rec.color} mb-2`}>
                            <RecIcon size={28} />
                            {rec.title}
                        </h2>
                        <p className="text-zinc-400">{rec.desc}</p>
                    </div>
                </div>

                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div>
                        <h3 className="text-lg font-bold mb-6">Recommended Allocation</h3>
                        <div className="space-y-4">
                            {rec.allocation.map(item => (
                                <div key={item.asset}>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-zinc-300">{item.asset}</span>
                                        <span className="font-bold">{item.percent}%</span>
                                    </div>
                                    <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full ${rec.color.replace('text-', 'bg-')}`}
                                            style={{ width: `${item.percent}%` }}
                                        />
                                    </div>
                                    <p className="text-xs text-zinc-500 mt-1">
                                        Amount to invest: ${(balance * item.percent / 100).toFixed(2)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-zinc-900/50 p-6 rounded-xl border border-zinc-800">
                        <h3 className="text-lg font-bold mb-4 text-white">Actionable Advice</h3>
                        <p className="text-zinc-300 leading-relaxed">
                            Based on your net capital, we recommend you execute the orders to match the target allocation.
                            <br /><br />
                            <strong className="text-white">Suggestion:</strong> {rec.action}
                        </p>
                        <button className="w-full mt-6 bg-white text-black font-bold py-3 rounded-lg hover:bg-zinc-200 transition-colors">
                            Execute Orders (Simulated)
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

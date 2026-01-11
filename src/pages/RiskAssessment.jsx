import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { AlertTriangle, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const questions = [
    {
        id: 1,
        text: "What is your primary goal for investing?",
        options: [
            { text: "Preserving my capital (Safety first)", score: 1 },
            { text: "Growth with some safety", score: 2 },
            { text: "Maximizing returns regardless of risk", score: 3 }
        ]
    },
    {
        id: 2,
        text: "How would you react if your portfolio lost 20% in a month?",
        options: [
            { text: "Sell everything immediately", score: 1 },
            { text: "Hold and wait for recovery", score: 2 },
            { text: "Buy more at a discount", score: 3 }
        ]
    },
    {
        id: 3,
        text: "How long do you plan to hold your investments?",
        options: [
            { text: "Less than 1 year", score: 1 },
            { text: "1-5 years", score: 2 },
            { text: "5+ years", score: 3 }
        ]
    }
];

export default function RiskAssessment() {
    const navigate = useNavigate();
    const [answers, setAnswers] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [currentRisk, setCurrentRisk] = useState(null);

    useEffect(() => {
        checkExistingRisk();
    }, []);

    const checkExistingRisk = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        const { data } = await supabase.from('profiles').select('risk_tolerance').eq('id', user.id).single();
        if (data?.risk_tolerance) {
            setCurrentRisk(data.risk_tolerance);
        }
    };

    const handleSelect = (qId, score) => {
        setAnswers({ ...answers, [qId]: score });
    };

    const calculateResult = () => {
        let total = 0;
        Object.values(answers).forEach(val => total += val);
        if (total <= 4) return 'Conservative';
        if (total <= 7) return 'Moderate';
        return 'Aggressive';
    };

    const handleSubmit = async () => {
        setSubmitting(true);
        const result = calculateResult();

        try {
            const { data: { user } } = await supabase.auth.getUser();

            // Upsert profile
            const { error } = await supabase.from('profiles').upsert({
                id: user.id,
                risk_tolerance: result,
                updated_at: new Date()
            });

            if (error) throw error;

            setCurrentRisk(result);
            // Optional: don't auto navigate, let them see result
        } catch (error) {
            console.error('Error saving risk profile:', error);
            alert('Failed to save assessment');
        } finally {
            setSubmitting(false);
        }
    };

    if (currentRisk && !Object.keys(answers).length) {
        return (
            <div className="max-w-2xl mx-auto text-center pt-20">
                <div className="bg-surface p-8 rounded-2xl border border-zinc-800 inline-block mb-8">
                    <CheckCircle className="w-16 h-16 text-primary mx-auto mb-4" />
                    <h2 className="text-3xl font-bold mb-2">Assessment Complete</h2>
                    <p className="text-zinc-400 mb-6">Your risk profile is:</p>
                    <div className="text-4xl font-bold text-primary mb-8">{currentRisk}</div>
                    <div className="flex gap-4 justify-center">
                        <button
                            onClick={() => { setCurrentRisk(null); setAnswers({}); }}
                            className="px-6 py-2 border border-zinc-700 rounded-lg hover:bg-zinc-800 transition-colors"
                        >
                            Retake Quiz
                        </button>
                        <button
                            onClick={() => navigate('/advisor')}
                            className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-emerald-600 transition-colors"
                        >
                            View Recommendations
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const allAnswered = Object.keys(answers).length === questions.length;

    return (
        <div className="max-w-3xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
                <AlertTriangle className="text-accent" size={32} />
                <h2 className="text-3xl font-bold">Risk Assessment</h2>
            </div>

            <div className="space-y-8">
                {questions.map((q) => (
                    <div key={q.id} className="bg-surface p-6 rounded-2xl border border-zinc-800">
                        <h3 className="text-xl font-medium mb-4">{q.text}</h3>
                        <div className="space-y-3">
                            {q.options.map((opt) => (
                                <button
                                    key={opt.text}
                                    onClick={() => handleSelect(q.id, opt.score)}
                                    className={`w-full text-left p-4 rounded-xl border transition-all ${answers[q.id] === opt.score
                                            ? 'border-primary bg-primary/10 text-primary'
                                            : 'border-zinc-800 hover:bg-zinc-800'
                                        }`}
                                >
                                    {opt.text}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 flex justify-end">
                <button
                    onClick={handleSubmit}
                    disabled={!allAnswered || submitting}
                    className="bg-primary hover:bg-emerald-600 text-white font-bold py-3 px-8 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {submitting ? 'Analyzing...' : 'Get Results'}
                </button>
            </div>
        </div>
    );
}

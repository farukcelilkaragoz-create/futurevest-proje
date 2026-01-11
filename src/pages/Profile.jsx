import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, Save } from 'lucide-react';

export default function Profile() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState({ full_name: '' });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        getProfile();
    }, []);

    const getProfile = async () => {
        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return navigate('/login');

            setUser(user);

            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();

            if (data) setProfile(data);
        } catch (error) {
            console.error('Error loading user data!');
        } finally {
            setLoading(false);
        }
    };

    const updateProfile = async () => {
        try {
            setSaving(true);
            const { error } = await supabase.from('profiles').upsert({
                id: user.id,
                ...profile,
                updated_at: new Date()
            });

            if (error) throw error;
            alert('Profile updated!');
        } catch (error) {
            alert('Error updating profile');
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/login');
    };

    if (loading) return <div className="p-8 text-center">Loading Profile...</div>;

    return (
        <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold mb-8">Profile & Settings</h2>

            <div className="bg-surface rounded-2xl border border-zinc-800 p-8">
                <div className="flex items-center gap-4 mb-8">
                    <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center text-zinc-500">
                        <User size={40} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold">{profile.full_name || 'User'}</h3>
                        <p className="text-zinc-400">{user?.email}</p>
                    </div>
                </div>

                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-zinc-400 mb-2">Full Name</label>
                        <input
                            type="text"
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                            value={profile.full_name || ''}
                            onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-zinc-400 mb-2">Email</label>
                        <input
                            type="email"
                            disabled
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-500 cursor-not-allowed"
                            value={user?.email || ''}
                        />
                    </div>

                    <div className="pt-4 flex gap-4">
                        <button
                            onClick={updateProfile}
                            disabled={saving}
                            className="flex items-center gap-2 bg-white text-black font-bold px-6 py-3 rounded-xl hover:bg-zinc-200 transition-colors disabled:opacity-50"
                        >
                            <Save size={18} />
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>

                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 bg-danger/10 text-danger font-bold px-6 py-3 rounded-xl hover:bg-danger hover:text-white transition-colors ml-auto"
                        >
                            <LogOut size={18} />
                            Sign Out
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

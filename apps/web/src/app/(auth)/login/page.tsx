"use client";
import { useState } from 'react';
import { AuthService } from '@/services/auth';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = await AuthService.login(email, password);
            login(data.access_token, data.user);
            toast.success('Welcome back!');
            // Redirect handled by login function or Effect
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex items-center justify-center p-4">
            <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-2xl p-8 w-full max-w-md shadow-2xl shadow-blue-900/10">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold mb-2 font-heading">Welcome Back</h1>
                    <p className="text-[var(--text-muted)] text-sm">Sign in to your <span className="font-semibold text-[var(--text-primary)]">MERIDIAN</span> account</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm text-[var(--text-muted)] mb-1">Email or Username</label>
                        <input
                            type="text"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-lg px-4 py-3 text-[var(--text-primary)] outline-none focus:border-blue-500 transition-colors"
                            placeholder="name@company.com or username"
                        />
                        <p className="text-xs text-[var(--text-muted)] mt-1">You can use your email address or username to login</p>
                    </div>
                    <div>
                        <div className="flex justify-between mb-1">
                            <label className="block text-sm text-[var(--text-muted)]">Password</label>
                            <Link href="#" className="text-xs text-blue-500 hover:underline">Forgot password?</Link>
                        </div>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-lg px-4 py-3 text-[var(--text-primary)] outline-none focus:border-blue-500 transition-colors"
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-50 shadow-lg shadow-blue-900/20"
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm text-[var(--text-muted)]">
                    Don't have an account?{' '}
                    <Link href="/register" className="text-blue-500 hover:underline font-medium">
                        Start Free Trial
                    </Link>
                </div>
            </div>
        </div>
    );
}

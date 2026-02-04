"use client";
import { useState } from 'react';
import { AuthService } from '@/services/auth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';

export default function RegisterPage() {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        company_name: '',
        admin_name: '',
        admin_email: '',
        admin_password: ''
    });
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await AuthService.registerTenant(formData);
            toast.success('Company created successfully! Please log in.');
            router.push('/login');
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
                    <h1 className="text-2xl font-bold mb-2 font-heading">Start Free Trial</h1>
                    <p className="text-[var(--text-muted)] text-sm">Create your company workspace in seconds</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm text-[var(--text-muted)] mb-1">Company Name</label>
                        <input
                            type="text"
                            required
                            value={formData.company_name}
                            onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                            className="w-full bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-lg px-4 py-3 text-[var(--text-primary)] outline-none focus:border-blue-500 transition-colors"
                            placeholder="Acme Trucking LLC"
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-[var(--text-muted)] mb-1">Full Name</label>
                        <input
                            type="text"
                            required
                            value={formData.admin_name}
                            onChange={(e) => setFormData({ ...formData, admin_name: e.target.value })}
                            className="w-full bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-lg px-4 py-3 text-[var(--text-primary)] outline-none focus:border-blue-500 transition-colors"
                            placeholder="John Doe"
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-[var(--text-muted)] mb-1">Work Email</label>
                        <input
                            type="email"
                            required
                            value={formData.admin_email}
                            onChange={(e) => setFormData({ ...formData, admin_email: e.target.value })}
                            className="w-full bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-lg px-4 py-3 text-[var(--text-primary)] outline-none focus:border-blue-500 transition-colors"
                            placeholder="john@acme.com"
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-[var(--text-muted)] mb-1">Password</label>
                        <input
                            type="password"
                            required
                            minLength={8}
                            value={formData.admin_password}
                            onChange={(e) => setFormData({ ...formData, admin_password: e.target.value })}
                            className="w-full bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-lg px-4 py-3 text-[var(--text-primary)] outline-none focus:border-blue-500 transition-colors"
                            placeholder="Must be at least 8 characters"
                        />
                    </div>

                    <p className="text-xs text-[var(--text-muted)] text-center pt-2">
                        By registering, you agree to our <Link href="#" className="underline">Terms of Service</Link> and <Link href="#" className="underline">Privacy Policy</Link>.
                    </p>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-50 shadow-lg shadow-blue-900/20"
                    >
                        {loading ? 'Creating Workspace...' : 'Create Workspace'}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm text-[var(--text-muted)]">
                    Already have an account?{' '}
                    <Link href="/login" className="text-blue-500 hover:underline font-medium">
                        Log in
                    </Link>
                </div>
            </div>
        </div>
    );
}

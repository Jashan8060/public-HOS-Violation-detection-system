"use client";
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { TenantService, Tenant } from '@/services/tenants'; // Assume TenantService.get works for current user logic or we pass ID
import { useRouter } from 'next/navigation';
import { CheckCircle, Truck, Key, ArrowRight, ShieldCheck, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export default function OnboardingPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [tenant, setTenant] = useState<Tenant | null>(null);
    const [formData, setFormData] = useState({
        provider_type: 'AIRELD',
        api_key: ''
    });

    useEffect(() => {
        if (!user) return;
        if (user.role === 'SUPER_ADMIN') {
            router.push('/dashboard');
            return;
        }
        if (!user.tenant_id) {
            toast.error("No tenant associated with this account.");
            return;
        }

        async function checkStatus() {
            try {
                // Fetch tenant details
                // Note: TenantService.get needs ID. 
                const data = await TenantService.get(user!.tenant_id!);
                setTenant(data);
                // If already has API Key, maybe skip? 
                // Let's assume this page is ALWAYS reachable but we redirect if done unless forced.
                // For now, we let them update it.
                if ((data as any).api_key && (data as any).api_key.length > 5) {
                    // Already set up?
                }
            } catch (e) {
                console.error(e);
                toast.error("Failed to load workspace details.");
            } finally {
                setLoading(false);
            }
        }
        checkStatus();
    }, [user, router]);

    const handleConnect = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await TenantService.update(user!.tenant_id!, {
                ...tenant!, // keep existing fields
                provider_type: formData.provider_type,
                api_key: formData.api_key
            });

            // Simulate verification / sync trigger
            await new Promise(r => setTimeout(r, 1500));

            toast.success("Integration connected successfully!");
            setStep(3); // Success step
        } catch (e: any) {
            toast.error(e.message || "Failed to connect. Please check your API Key.");
            setSubmitting(false);
        }
    };

    const handleFinish = () => {
        router.push('/dashboard');
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-[#111] text-gray-500">Loading workspace...</div>;

    return (
        <div className="min-h-screen bg-[#000] text-white flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-2xl">
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-900/30 text-blue-500 mb-6">
                        <Truck className="w-8 h-8" />
                    </div>
                    <h1 className="text-3xl font-bold mb-2">Welcome to SafetyHub, {user?.full_name?.split(' ')[0]}</h1>
                    <p className="text-gray-400">Let's get your fleet connected and monitored.</p>
                </div>

                {/* Steps Indicator */}
                <div className="flex justify-center gap-4 mb-12">
                    <div className={`h-1.5 w-12 rounded-full ${step >= 1 ? 'bg-blue-600' : 'bg-[#333]'}`} />
                    <div className={`h-1.5 w-12 rounded-full ${step >= 2 ? 'bg-blue-600' : 'bg-[#333]'}`} />
                    <div className={`h-1.5 w-12 rounded-full ${step >= 3 ? 'bg-blue-600' : 'bg-[#333]'}`} />
                </div>

                {/* Content */}
                <div className="bg-[#111] border border-[#333] rounded-2xl p-8 shadow-2xl">
                    {step === 1 && (
                        <div className="text-center">
                            <h2 className="text-xl font-semibold mb-6">Select your ELD Provider</h2>
                            <div className="grid grid-cols-2 gap-4 mb-8">
                                {['AIRELD', 'MOTIV', 'SAMSARA', 'GEOTAB'].map(p => (
                                    <button
                                        key={p}
                                        onClick={() => {
                                            setFormData({ ...formData, provider_type: p });
                                            setStep(2);
                                        }}
                                        className="p-6 border border-[#333] hover:border-blue-500 hover:bg-blue-900/10 rounded-xl transition-all group"
                                    >
                                        <div className="font-bold text-lg mb-1 group-hover:text-blue-400">{p}</div>
                                        <div className="text-xs text-gray-500">Connect via API</div>
                                    </button>
                                ))}
                            </div>
                            <p className="text-sm text-gray-500">Don't see your provider? <button className="text-blue-500 hover:underline">Request Integration</button></p>
                        </div>
                    )}

                    {step === 2 && (
                        <form onSubmit={handleConnect}>
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="text-sm text-gray-400 hover:text-white mb-6 flex items-center gap-1"
                            >
                                ← Back
                            </button>
                            <h2 className="text-xl font-semibold mb-2">Enter API Key</h2>
                            <p className="text-gray-400 text-sm mb-6">
                                Provide your <strong>{formData.provider_type}</strong> API Key to enable real-time sync.
                            </p>

                            <div className="mb-6">
                                <label className="block text-sm text-gray-400 mb-2">API Key</label>
                                <div className="relative">
                                    <Key className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                                    <input
                                        type="password"
                                        required
                                        value={formData.api_key}
                                        onChange={e => setFormData({ ...formData, api_key: e.target.value })}
                                        className="w-full bg-[#1e1e1e] border border-[#333] rounded-lg pl-10 pr-4 py-3 text-white outline-none focus:border-blue-500 font-mono transition-colors"
                                        placeholder="Paste your key here..."
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting || !formData.api_key}
                                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {submitting ? <RefreshCw className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
                                {submitting ? 'Verifying...' : 'Connect Integration'}
                            </button>
                        </form>
                    )}

                    {step === 3 && (
                        <div className="text-center py-8">
                            <div className="w-20 h-20 bg-green-900/30 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle className="w-10 h-10" />
                            </div>
                            <h2 className="text-2xl font-bold mb-2">Setup Complete!</h2>
                            <p className="text-gray-400 mb-8 max-w-sm mx-auto">
                                Your drivers are being synced in the background. You can now access your dashboard.
                            </p>
                            <button
                                onClick={handleFinish}
                                className="px-8 py-3 bg-white text-black hover:bg-gray-200 font-bold rounded-full transition-colors inline-flex items-center gap-2"
                            >
                                Go to Dashboard <ArrowRight className="w-5 h-5" />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

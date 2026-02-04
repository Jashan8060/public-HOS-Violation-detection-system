'use client';
import { useEffect, useState } from 'react';
import { Tenant, TenantService, Driver } from '@/services/tenants';
import { notFound, useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

export default function TenantDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;

    const [tenant, setTenant] = useState<Tenant | null>(null);
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Edit Form State
    const [formData, setFormData] = useState({ name: '', provider_type: '', api_key: '' });

    useEffect(() => {
        loadData();
    }, [id]);

    async function loadData() {
        try {
            const [t, d] = await Promise.all([
                TenantService.get(id),
                TenantService.listDrivers(id)
            ]);
            setTenant(t);
            setFormData({ name: t.name, provider_type: t.provider_type, api_key: t.api_key || '' });
            setDrivers(d);
        } catch (e) {
            console.error(e);
            // notFound(); // causes build error if used in client component effectively?
            // Just redirect or show error
        } finally {
            setLoading(false);
        }
    }

    async function handleSuspend() {
        if (!confirm('Are you sure you want to suspend this tenant? This will stop all data ingestion.')) return;

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://127.0.0.1:8000/api/tenants/${id}/suspend`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Failed to suspend');
            alert('Tenant suspended successfully');
            await loadData();
        } catch (e) {
            alert('Failed to suspend tenant');
        }
    }

    async function handleReactivate() {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://127.0.0.1:8000/api/tenants/${id}/reactivate`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Failed to reactivate');
            alert('Tenant reactivated successfully');
            await loadData();
        } catch (e) {
            alert('Failed to reactivate tenant');
        }
    }

    async function handleSave() {
        setSaving(true);
        try {
            await TenantService.update(id, formData);
            setTenant(prev => prev ? { ...prev, ...formData } : null);
            alert('Saved successfully');
        } catch (e) {
            alert('Failed to save');
        } finally {
            setSaving(false);
        }
    }

    if (loading) return <div className="p-8 text-gray-400">Loading...</div>;
    if (!tenant) return <div className="p-8">Tenant not found</div>;

    return (
        <div className="p-8 max-w-5xl">
            <Link href="/admin/tenants" className="text-gray-500 hover:text-white mb-4 inline-block">
                &larr; Back to Tenants
            </Link>

            <div className="flex justify-between items-start mb-8">
                <div>
                    <h1 className="text-3xl font-bold mb-2">{tenant.name}</h1>
                    <p className="text-gray-400">ID: {tenant.id}</p>
                </div>
                <div className="text-right">
                    <span className={`inline-block px-3 py-1 rounded text-sm ${(tenant as any).is_suspended
                        ? 'bg-red-900 text-red-300'
                        : 'bg-green-900 text-green-300'
                        }`}>
                        {(tenant as any).is_suspended ? 'Suspended' : 'Active'}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Settings Column */}
                <div className="md:col-span-1 space-y-6">
                    <section className="bg-[#1e1e1e] border border-[#333] rounded-lg p-6">
                        <h2 className="text-xl font-semibold mb-4">Settings</h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Company Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-[#111] border border-[#333] rounded px-3 py-2 text-white outline-none focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Provider</label>
                                <select
                                    value={formData.provider_type}
                                    onChange={e => setFormData({ ...formData, provider_type: e.target.value })}
                                    className="w-full bg-[#111] border border-[#333] rounded px-3 py-2 text-white outline-none"
                                >
                                    <option value="AIRELD">AirELD</option>
                                    <option value="GEOTAB">Geotab</option>
                                    <option value="MOTIV">Motive</option>
                                    <option value="SAMSARA">Samsara</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-1">API Key</label>
                                <input
                                    type="text"
                                    value={formData.api_key}
                                    onChange={e => setFormData({ ...formData, api_key: e.target.value })}
                                    className="w-full bg-[#111] border border-[#333] rounded px-3 py-2 text-white focus:border-blue-500 outline-none font-mono text-sm"
                                    placeholder="Enter new API key to update"
                                />
                            </div>

                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded disabled:opacity-50"
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </section>

                    <section className="bg-[#1e1e1e] border border-[#333] rounded-lg p-6">
                        <h2 className="text-xl font-semibold mb-4 text-red-400">Danger Zone</h2>
                        {(tenant as any).is_suspended ? (
                            <button
                                onClick={handleReactivate}
                                className="w-full border border-green-900 text-green-500 hover:bg-green-900/20 py-2 rounded"
                            >
                                Reactivate Tenant
                            </button>
                        ) : (
                            <button
                                onClick={handleSuspend}
                                className="w-full border border-red-900 text-red-500 hover:bg-red-900/20 py-2 rounded"
                            >
                                Suspend Tenant
                            </button>
                        )}
                    </section>
                </div>

                {/* Drivers Column */}
                <div className="md:col-span-2">
                    <section className="bg-[#1e1e1e] border border-[#333] rounded-lg p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold">Drivers ({drivers.length})</h2>
                            {/* Add Driver Button? For MVP, likely auto-synced */}
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="text-gray-400 border-b border-[#333] text-sm">
                                    <tr>
                                        <th className="pb-3 px-2">Name</th>
                                        <th className="pb-3 px-2">External ID</th>
                                        <th className="pb-3 px-2">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#333]">
                                    {drivers.map(d => (
                                        <tr key={d.id} className="hover:bg-[#252525]">
                                            <td className="py-3 px-2 font-medium">{d.name}</td>
                                            <td className="py-3 px-2 text-gray-500 text-sm">{d.external_id}</td>
                                            <td className="py-3 px-2">
                                                <span className={`inline-block w-2 h-2 rounded-full mr-2 ${d.active ? 'bg-green-500' : 'bg-gray-500'}`}></span>
                                                {d.active ? 'Active' : 'Inactive'}
                                            </td>
                                        </tr>
                                    ))}
                                    {drivers.length === 0 && (
                                        <tr>
                                            <td colSpan={3} className="py-8 text-center text-gray-500">
                                                No drivers found for this tenant.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}

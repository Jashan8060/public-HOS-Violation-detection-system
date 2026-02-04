'use client';
import { useEffect, useState } from 'react';
import { Tenant, TenantService, NewTenantRequest } from '@/services/tenants';
import Link from 'next/link';

export default function TenantListPage() {
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newTenant, setNewTenant] = useState<NewTenantRequest>({ name: '', provider_type: 'AIRELD', api_key: '' });

    useEffect(() => {
        loadTenants();
    }, []);

    async function loadTenants() {
        try {
            const data = await TenantService.list();
            setTenants(data);
        } catch (e) {
            console.error(e);
            alert('Failed to load tenants');
        } finally {
            setLoading(false);
        }
    }

    async function handleCreate() {
        if (!newTenant.name) return;
        try {
            await TenantService.create(newTenant);
            setShowModal(false);
            setNewTenant({ name: '', provider_type: 'AIRELD', api_key: '' });
            loadTenants();
        } catch (e) {
            console.error(e);
            alert('Failed to create tenant');
        }
    }

    return (
        <div className="p-8 space-y-8 animate-fade-in text-[var(--text-primary)]">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold font-heading tracking-tight">Tenant Management</h1>
                    <p className="text-[var(--text-muted)] mt-1">Onboard and manage fleet tenants</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-lg shadow-lg shadow-blue-900/20 font-medium transition-all hover:scale-105 active:scale-95"
                >
                    + Add Tenant
                </button>
            </div>

            {loading ? (
                <div className="text-[var(--text-muted)] animate-pulse">Loading tenants...</div>
            ) : (
                <div className="bg-[var(--bg-secondary)] rounded-2xl border border-[var(--border-primary)] overflow-hidden shadow-sm">
                    <table className="w-full text-left">
                        <thead className="bg-[var(--bg-tertiary)] text-[var(--text-muted)] border-b border-[var(--border-primary)]">
                            <tr>
                                <th className="p-4 font-medium">Name</th>
                                <th className="p-4 font-medium">Provider</th>
                                <th className="p-4 font-medium">Drivers</th>
                                <th className="p-4 font-medium">Created</th>
                                <th className="p-4 font-medium">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-primary)]">
                            {tenants.map((t) => (
                                <tr key={t.id} className="hover:bg-[var(--bg-primary)]/50 transition-colors">
                                    <td className="p-4 font-medium text-[var(--text-primary)]">{t.name}</td>
                                    <td className="p-4">
                                        <span className="px-2 py-1 rounded text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                                            {t.provider_type}
                                        </span>
                                    </td>
                                    <td className="p-4 text-[var(--text-primary)] font-mono">{t.driver_count}</td>
                                    <td className="p-4 text-[var(--text-muted)] text-sm">
                                        {new Date(t.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="p-4">
                                        <Link
                                            href={`/admin/tenants/${t.id}`}
                                            className="text-blue-400 hover:text-blue-300 hover:underline font-medium text-sm"
                                        >
                                            Manage
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                            {tenants.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="p-12 text-center text-[var(--text-muted)]">
                                        No tenants found. Create one to get started.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-2xl p-8 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
                        <h2 className="text-xl font-bold mb-6 font-heading text-[var(--text-primary)]">Add New Tenant</h2>

                        <div className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-[var(--text-muted)] mb-1.5">Company Name</label>
                                <input
                                    type="text"
                                    value={newTenant.name}
                                    onChange={e => setNewTenant({ ...newTenant, name: e.target.value })}
                                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-lg px-4 py-2.5 text-[var(--text-primary)] focus:border-blue-500 outline-none transition-colors"
                                    placeholder="Acme Logistics"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-[var(--text-muted)] mb-1.5">Provider Type</label>
                                <select
                                    value={newTenant.provider_type}
                                    onChange={e => setNewTenant({ ...newTenant, provider_type: e.target.value })}
                                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-lg px-4 py-2.5 text-[var(--text-primary)] outline-none transition-colors"
                                >
                                    <option value="AIRELD">AirELD (Default)</option>
                                    <option value="GEOTAB">Geotab</option>
                                    <option value="MOTIV">Motive</option>
                                    <option value="SAMSARA">Samsara</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-[var(--text-muted)] mb-1.5">API Key (Optional)</label>
                                <input
                                    type="text"
                                    value={newTenant.api_key || ''}
                                    onChange={e => setNewTenant({ ...newTenant, api_key: e.target.value })}
                                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-lg px-4 py-2.5 text-[var(--text-primary)] focus:border-blue-500 outline-none transition-colors"
                                    placeholder="Enter provider API key"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-8">
                            <button
                                onClick={() => setShowModal(false)}
                                className="px-4 py-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreate}
                                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-medium shadow-lg shadow-blue-900/20 transition-all hover:scale-105 active:scale-95"
                            >
                                Create Tenant
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

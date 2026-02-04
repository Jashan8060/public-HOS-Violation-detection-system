'use client';
import React, { useEffect, useState } from 'react';
import { FileText, Filter, ChevronDown } from 'lucide-react';

interface AuditLog {
    id: number;
    action: string;
    actor_id: string | null;
    actor_email: string | null;
    target_type: string;
    target_id: string;
    details: Record<string, any>;
    ip_address: string | null;
    created_at: string;
}

export default function AuditLogsPage() {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [actionFilter, setActionFilter] = useState('all');
    const [targetTypeFilter, setTargetTypeFilter] = useState('all');
    const [expandedLog, setExpandedLog] = useState<number | null>(null);

    useEffect(() => {
        loadLogs();
    }, [page, actionFilter, targetTypeFilter]);

    async function loadLogs() {
        const token = localStorage.getItem('token');
        const params = new URLSearchParams({
            page: page.toString(),
            limit: '50'
        });

        if (actionFilter !== 'all') params.append('action', actionFilter);
        if (targetTypeFilter !== 'all') params.append('target_type', targetTypeFilter);

        try {
            const res = await fetch(`http://127.0.0.1:8000/api/admin/audit-logs?${params}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Failed to fetch audit logs');
            const data = await res.json();
            setLogs(data);
        } catch (e) {
            console.error(e);
            alert('Failed to load audit logs');
        } finally {
            setLoading(false);
        }
    }

    function getActionBadgeColor(action: string) {
        if (action.includes('SUSPENDED') || action.includes('DEACTIVATE')) return 'bg-red-900/30 text-red-400';
        if (action.includes('REACTIVATE') || action.includes('CREATED')) return 'bg-green-900/30 text-green-400';
        if (action.includes('UPDATED') || action.includes('PASSWORD_RESET')) return 'bg-yellow-900/30 text-yellow-400';
        return 'bg-blue-900/30 text-blue-400';
    }

    return (
        <div className="p-8 max-w-7xl">
            <header className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-purple-600/10 rounded-lg">
                        <FileText className="w-6 h-6 text-purple-600" />
                    </div>
                    <h1 className="text-3xl font-bold text-[var(--text-primary)] font-heading">Audit Logs</h1>
                </div>
                <p className="text-[var(--text-muted)] ml-1">Platform activity and compliance tracking</p>
            </header>

            {/* Filters */}
            <div className="flex gap-4 mb-6">
                <div>
                    <label className="block text-sm text-[var(--text-muted)] mb-1">Action</label>
                    <select
                        value={actionFilter}
                        onChange={e => setActionFilter(e.target.value)}
                        className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg px-4 py-2 text-[var(--text-primary)]"
                    >
                        <option value="all">All Actions</option>
                        <option value="TENANT_SUSPENDED">Tenant Suspended</option>
                        <option value="TENANT_REACTIVATED">Tenant Reactivated</option>
                        <option value="USER_DEACTIVATED">User Deactivated</option>
                        <option value="USER_UPDATED">User Updated</option>
                        <option value="PASSWORD_RESET">Password Reset</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm text-[var(--text-muted)] mb-1">Target Type</label>
                    <select
                        value={targetTypeFilter}
                        onChange={e => setTargetTypeFilter(e.target.value)}
                        className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg px-4 py-2 text-[var(--text-primary)]"
                    >
                        <option value="all">All Types</option>
                        <option value="TENANT">Tenant</option>
                        <option value="USER">User</option>
                        <option value="DRIVER">Driver</option>
                    </select>
                </div>
            </div>

            {/* Audit Log Table */}
            {loading ? (
                <div className="text-[var(--text-muted)]">Loading...</div>
            ) : (
                <>
                    <div className="bg-[var(--bg-primary)] rounded-lg border border-[var(--border-primary)] overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-[var(--bg-secondary)] text-[var(--text-muted)] border-b border-[var(--border-primary)]">
                                <tr>
                                    <th className="p-4">Timestamp</th>
                                    <th className="p-4">Action</th>
                                    <th className="p-4">Actor</th>
                                    <th className="p-4">Target</th>
                                    <th className="p-4">Details</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border-primary)]">
                                {logs.map(log => (
                                    <React.Fragment key={log.id}>
                                        <tr
                                            className="hover:bg-[var(--bg-secondary)] cursor-pointer"
                                            onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
                                        >
                                            <td className="p-4 text-sm text-[var(--text-muted)]">
                                                {new Date(log.created_at).toLocaleString()}
                                            </td>
                                            <td className="p-4">
                                                <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getActionBadgeColor(log.action)}`}>
                                                    {log.action.replace(/_/g, ' ')}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div>
                                                    <p className="text-sm text-[var(--text-primary)]">{log.actor_email || 'System'}</p>
                                                    {log.ip_address && (
                                                        <p className="text-xs text-[var(--text-muted)]">{log.ip_address}</p>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <p className="text-sm text-[var(--text-primary)]">{log.target_type}</p>
                                                <p className="text-xs text-[var(--text-muted)] font-mono">{log.target_id.slice(0, 8)}...</p>
                                            </td>
                                            <td className="p-4">
                                                <ChevronDown
                                                    className={`w-4 h-4 text-[var(--text-muted)] transition-transform ${expandedLog === log.id ? 'rotate-180' : ''
                                                        }`}
                                                />
                                            </td>
                                        </tr>
                                        {expandedLog === log.id && (
                                            <tr>
                                                <td colSpan={5} className="p-4 bg-[var(--bg-tertiary)]">
                                                    <div className="text-sm">
                                                        <p className="text-[var(--text-muted)] mb-2">Additional Details:</p>
                                                        <pre className="bg-[var(--bg-primary)] p-3 rounded border border-[var(--border-primary)] text-xs overflow-x-auto">
                                                            {JSON.stringify(log.details, null, 2)}
                                                        </pre>
                                                        <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                                                            <div>
                                                                <span className="text-[var(--text-muted)]">Actor ID:</span>
                                                                <span className="ml-2 font-mono text-[var(--text-primary)]">{log.actor_id}</span>
                                                            </div>
                                                            <div>
                                                                <span className="text-[var(--text-muted)]">Target ID:</span>
                                                                <span className="ml-2 font-mono text-[var(--text-primary)]">{log.target_id}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex justify-between items-center mt-6">
                        <button
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="px-4 py-2 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg text-[var(--text-primary)] disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <span className="text-[var(--text-muted)]">Page {page}</span>
                        <button
                            onClick={() => setPage(p => p + 1)}
                            disabled={logs.length < 50}
                            className="px-4 py-2 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg text-[var(--text-primary)] disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}

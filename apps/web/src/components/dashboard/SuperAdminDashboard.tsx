"use client";
import React, { useEffect, useState } from 'react';
import { TenantService, Tenant } from '@/services/tenants';
import { Building, Server, Users, Activity, AlertCircle, TrendingUp, ShieldCheck, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface PlatformStats {
    total_tenants: number;
    active_tenants: number;
    total_drivers: number;
    total_users: number;
    violations_24h: number;
    new_tenants_7d: number;
    active_drivers_7d: number;
}

export function SuperAdminDashboard() {
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [stats, setStats] = useState<PlatformStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            try {
                const [tenantList, platformStats] = await Promise.all([
                    TenantService.list(),
                    fetchPlatformStats()
                ]);
                setTenants(tenantList);
                setStats(platformStats);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);

    async function fetchPlatformStats(): Promise<PlatformStats> {
        const token = localStorage.getItem('token');
        const res = await fetch('http://127.0.0.1:8000/api/admin/stats', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Failed to fetch stats');
        return res.json();
    }

    const totalTenants = stats?.total_tenants || 0;
    const activeTenants = stats?.active_tenants || 0;
    const totalDrivers = stats?.total_drivers || 0;

    return (
        <div className="p-8 space-y-8 animate-fade-in text-[var(--text-primary)] relative z-10">
            {/* Ambient Background Layer */}
            <div className="ambient-glow-blue" />

            {/* MERIDIAN GOD-VIEW HEADER */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
                <div>
                    <h1 className="text-3xl font-bold font-heading tracking-tight flex items-center gap-3">
                        <div className="p-2 glass-panel rounded-lg border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.3)]">
                            <ShieldCheck className="w-8 h-8 text-blue-400 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                        </div>
                        <span className="text-[var(--text-primary)]">MERIDIAN</span>
                        <span className="text-blue-400/50 font-light text-2xl">| COMMAND</span>
                    </h1>
                    <p className="text-[var(--text-muted)] mt-1 ml-1">Global compliance oversight active</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="px-4 py-2 glass-panel border border-[var(--glass-border)] rounded-full text-xs font-mono text-green-400 flex items-center gap-2 shadow-lg">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        SYSTEM OPTIMAL
                    </div>
                </div>
            </header>

            {/* GOD-VIEW MAP & HERO STATS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Map Visualization (Placeholder) */}
                <div className="lg:col-span-2 glass-panel p-1 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-blue-900/5 mix-blend-overlay"></div>
                    <div className="relative w-full h-full rounded-xl overflow-hidden bg-[var(--bg-secondary)]/50 backdrop-blur-sm">
                        {/* Abstract Map Grid */}
                        <div className="absolute inset-0 opacity-20" style={{
                            backgroundImage: 'radial-gradient(rgba(59,130,246,0.5) 1px, transparent 1px)',
                            backgroundSize: '30px 30px'
                        }}></div>

                        <div className="relative z-10 flex flex-col items-center justify-center h-72">
                            <div className="p-4 rounded-full bg-blue-500/10 border border-blue-500/20 mb-4 animate-pulse-slow">
                                <TrendingUp className="w-10 h-10 text-blue-400" />
                            </div>
                            <h3 className="text-xl font-heading font-semibold text-[var(--text-primary)]">Live Fleet Operations Map</h3>
                            <p className="text-sm text-[var(--text-muted)] mt-2">Real-time geospatial visualization coming in Phase 3</p>
                            <button className="mt-6 px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors shadow-[0_0_20px_rgba(37,99,235,0.3)]">
                                Initialize Map Engine
                            </button>
                        </div>
                    </div>
                </div>

                {/* Primary KPIs */}
                <div className="space-y-4">
                    <div className="glass-panel p-6 relative overflow-hidden group hover:border-blue-500/30 transition-colors">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                        <div className="relative z-10">
                            <div className="flex items-center gap-2 mb-2 text-blue-300">
                                <Building className="w-5 h-5" />
                                <span className="text-sm font-semibold uppercase tracking-wider">Active Fleets</span>
                            </div>
                            <div className="text-5xl font-bold font-heading text-white tracking-tight drop-shadow-lg">{loading ? '...' : totalTenants}</div>
                            <div className="text-xs text-blue-200/60 mt-3 flex items-center gap-1 font-medium bg-blue-500/10 w-fit px-2 py-1 rounded">
                                <TrendingUp className="w-3 h-3" />
                                +{stats?.new_tenants_7d || 0} this week
                            </div>
                        </div>
                    </div>

                    <div className="glass-panel p-6 relative overflow-hidden group hover:border-purple-500/30 transition-colors">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                        <div className="relative z-10">
                            <div className="flex items-center gap-2 mb-2 text-purple-300">
                                <Users className="w-5 h-5" />
                                <span className="text-sm font-semibold uppercase tracking-wider">Total Drivers</span>
                            </div>
                            <div className="text-5xl font-bold font-heading text-white tracking-tight drop-shadow-lg">{loading ? '...' : totalDrivers}</div>
                            <div className="text-xs text-purple-200/60 mt-3 flex items-center gap-1 font-medium bg-purple-500/10 w-fit px-2 py-1 rounded">
                                <Activity className="w-3 h-3" />
                                {stats?.active_drivers_7d || 0} active in last 7d
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions & Recent Activity Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Quick Actions */}
                <div className="lg:col-span-1 space-y-6">
                    <h2 className="text-lg font-semibold font-heading text-[var(--text-primary)] flex items-center gap-2">
                        <span className="w-1 h-6 bg-blue-500 rounded-full"></span>
                        Quick Actions
                    </h2>
                    <div className="grid gap-3">
                        <Link href="/admin/tenants" className="glass-panel p-4 hover:bg-white/5 transition-all duration-200 flex items-center gap-4 group">
                            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400 group-hover:scale-110 transition-transform duration-300 border border-blue-500/20">
                                <Building className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-[var(--text-primary)] group-hover:text-blue-400 transition-colors">Manage Tenants</h3>
                                <p className="text-xs text-[var(--text-muted)]">Onboard or suspend fleets</p>
                            </div>
                        </Link>

                        <Link href="/admin/users" className="glass-panel p-4 hover:bg-white/5 transition-all duration-200 flex items-center gap-4 group">
                            <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400 group-hover:scale-110 transition-transform duration-300 border border-purple-500/20">
                                <Users className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-[var(--text-primary)] group-hover:text-purple-400 transition-colors">User Management</h3>
                                <p className="text-xs text-[var(--text-muted)]">Admin access controls</p>
                            </div>
                        </Link>

                        <Link href="/admin/audit" className="glass-panel p-4 hover:bg-white/5 transition-all duration-200 flex items-center gap-4 group">
                            <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400 group-hover:scale-110 transition-transform duration-300 border border-amber-500/20">
                                <AlertCircle className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-[var(--text-primary)] group-hover:text-amber-400 transition-colors">Audit Logs</h3>
                                <p className="text-xs text-[var(--text-muted)]">Security & Compliance trail</p>
                            </div>
                        </Link>
                    </div>
                </div>

                {/* Recent Tenants List */}
                <div className="lg:col-span-2 glass-panel p-6">
                    <div className="flex justify-between items-center mb-6 border-b border-[var(--glass-border)] pb-4">
                        <h2 className="text-lg font-semibold font-heading text-[var(--text-primary)] flex items-center gap-2">
                            <span className="w-1 h-6 bg-green-500 rounded-full"></span>
                            Recent Tenant Activity
                        </h2>
                        <Link href="/admin/tenants" className="text-xs text-blue-400 hover:text-blue-300 font-medium tracking-wide uppercase border border-blue-500/30 px-3 py-1 rounded-full hover:bg-blue-500/10 transition-colors">View All &rarr;</Link>
                    </div>

                    {loading ? (
                        <div className="animate-pulse space-y-4">
                            {[1, 2, 3].map(i => <div key={i} className="h-16 bg-[var(--bg-tertiary)]/50 rounded-xl"></div>)}
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {tenants.slice(0, 5).map(t => (
                                <div key={t.id} className="group flex justify-between items-center p-3 hover:bg-[var(--glass-surface)] rounded-xl transition-all border border-transparent hover:border-[var(--glass-border)]">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-800 to-slate-900 border border-[var(--border-secondary)] flex items-center justify-center text-xs font-bold text-white shadow-lg">
                                            {t.name.substring(0, 2).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-medium text-sm text-[var(--text-primary)] group-hover:text-blue-300 transition-colors">{t.name}</p>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-secondary)] bg-[var(--bg-tertiary)] px-2 py-0.5 rounded border border-[var(--border-primary)]">
                                                    {t.provider_type}
                                                </span>
                                                <span className="text-xs text-[var(--text-muted)] font-mono">#{t.id.substring(0, 8)}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-right hidden sm:block">
                                            {t.is_active ?
                                                <span className="badge-glass badge-success">Active</span> :
                                                <span className="badge-glass badge-danger">Suspended</span>
                                            }
                                        </div>
                                        <Link href={`/admin/tenants/${t.id}`} className="p-2 text-[var(--text-muted)] hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                                            <ChevronRight className="w-4 h-4" />
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

"use client";

import { useEffect, useState } from 'react';
import { fetchDrivers, DriverState } from '@/lib/api';
import { DriverCard } from '@/components/DriverCard';
import { ShieldCheck, RefreshCw, Users, AlertTriangle, Truck, Coffee, Activity, ChevronRight, AlertCircle } from 'lucide-react';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { TenantService } from '@/services/tenants';

// --- Helper Components ---
interface StatCardProps {
    label: string;
    value: number | string;
    icon: React.ElementType;
    variant?: 'default' | 'success' | 'danger' | 'warning';
    onClick?: () => void;
    active?: boolean;
}

function StatCard({ label, value, icon: Icon, variant = 'default', onClick, active = false }: StatCardProps) {
    const variants = {
        default: 'text-slate-700 dark:text-slate-200',
        success: 'text-green-600 dark:text-green-400',
        danger: 'text-red-600 dark:text-red-400',
        warning: 'text-amber-600 dark:text-amber-400',
    };

    return (
        <button
            onClick={onClick}
            className={cn(
                'p-4 bg-[var(--bg-primary)] rounded-xl border shadow-sm',
                'flex items-center justify-between w-full text-left',
                'hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200',
                'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
                active
                    ? 'border-blue-500 ring-2 ring-blue-500 ring-offset-2'
                    : 'border-[var(--border-primary)]'
            )}
        >
            <div>
                <span className="text-xs text-[var(--text-muted)] font-semibold uppercase tracking-wide">
                    {label}
                </span>
                <div className={`text-2xl font-bold ${variants[variant]}`}>
                    {value}
                </div>
            </div>
            <div className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center transition-colors',
                variant === 'danger' ? 'bg-red-100 dark:bg-red-900/30 text-red-600' :
                    variant === 'success' ? 'bg-green-100 dark:bg-green-900/30 text-green-600' :
                        variant === 'warning' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600' :
                            'bg-slate-100 dark:bg-slate-800 text-slate-600'
            )}>
                <Icon className="w-5 h-5" />
            </div>
        </button>
    );
}

// --- Main Tenant Dashboard ---
export function TenantDashboard() {
    const { user, token } = useAuth();
    const router = useRouter();
    const [drivers, setDrivers] = useState<DriverState[]>([]);
    const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'active' | 'violations'>('active');
    const [mounted, setMounted] = useState(false);

    const refresh = async () => {
        const data = await fetchDrivers(token);
        setDrivers(data);
        setLastUpdated(new Date());
        setLoading(false);
    };

    useEffect(() => {
        // Check Onboarding Status
        async function checkIntegration() {
            if (!user?.tenant_id) return;
            try {
                const tenant = await TenantService.get(user.tenant_id);
                // @ts-ignore
                if (!tenant.api_key && !(tenant as any).api_key_enc) {
                    router.push('/onboarding');
                } else if (tenant.api_key === '') {
                    router.push('/onboarding');
                }
            } catch (e) {
                console.error("Failed to check integration status", e);
            }
        }
        checkIntegration();
    }, [user, router, token]);

    useEffect(() => {
        setMounted(true);
        if (token) {
            refresh();
        }
        const interval = setInterval(() => {
            if (token) refresh();
        }, 5000); // 5s polling
        return () => clearInterval(interval);
    }, [token]);

    // --- Computed Stats ---
    const activeDrivers = drivers.filter(d =>
        ['DR', 'ON', 'DRIVING', 'ON_DUTY_NOT_DRIVING'].includes(d.current_status)
    );
    const drivingDrivers = drivers.filter(d =>
        ['DR', 'DRIVING'].includes(d.current_status)
    );
    const violationDrivers = drivers.filter(d =>
        (d.shift_drive_time_sec > 11 * 3600) ||
        (d.shift_on_duty_sec > 14 * 3600) ||
        (d.current_status === 'DRIVING' && (!d.is_logged_in || !d.is_engine_on))
    );
    const restingDrivers = drivers.filter(d =>
        ['OFF', 'SB', 'OFF_DUTY', 'SLEEPER_BERTH'].includes(d.current_status)
    );

    const driversAtRisk = drivers.filter(d =>
        ((d.shift_drive_time_sec / 3600) / 11 >= 0.8) ||
        ((d.shift_on_duty_sec / 3600) / 14 >= 0.8)
    ).length;

    // Fleet Health Score (Simple Heuristic)
    const totalDrivers = drivers.length;
    const complianceScore = totalDrivers > 0
        ? Math.round(((totalDrivers - violationDrivers.length) / totalDrivers) * 100)
        : 100;

    // Recently Active (Last 8 Days)
    const recentlyActive = drivers.filter(d => {
        const lastChange = new Date(d.last_status_change).getTime();
        const eightDaysAgo = Date.now() - (8 * 24 * 60 * 60 * 1000);
        return lastChange > eightDaysAgo || ['DR', 'ON', 'DRIVING', 'ON_DUTY_NOT_DRIVING'].includes(d.current_status);
    }).sort((a, b) => new Date(b.last_status_change).getTime() - new Date(a.last_status_change).getTime())
        .slice(0, 5); // Top 5

    // Priority sorting function
    const sortDriversByPriority = (driversList: DriverState[]) => {
        return [...driversList].sort((a, b) => {
            // Helper functions
            const hasViolation = (d: DriverState) =>
                (d.shift_drive_time_sec > 11 * 3600) ||
                (d.shift_on_duty_sec > 14 * 3600) ||
                (d.current_status === 'DRIVING' && (!d.is_logged_in || !d.is_engine_on));

            const isAtRisk = (d: DriverState) =>
                ((d.shift_drive_time_sec / 3600) / 11 >= 0.8) ||
                ((d.shift_on_duty_sec / 3600) / 14 >= 0.8);

            const isDriving = (d: DriverState) =>
                ['DR', 'DRIVING'].includes(d.current_status);

            const aHasViolation = hasViolation(a);
            const bHasViolation = hasViolation(b);
            if (aHasViolation !== bHasViolation) return aHasViolation ? -1 : 1;

            const aAtRisk = isAtRisk(a);
            const bAtRisk = isAtRisk(b);
            if (aAtRisk !== bAtRisk) return aAtRisk ? -1 : 1;

            const aIsDriving = isDriving(a);
            const bIsDriving = isDriving(b);
            if (aIsDriving !== bIsDriving) return aIsDriving ? -1 : 1;

            return a.driver_id.localeCompare(b.driver_id);
        });
    };

    const filteredDrivers = filter === 'all' ? drivers :
        filter === 'active' ? activeDrivers :
            filter === 'violations' ? violationDrivers : drivers;

    const displayedDrivers = sortDriversByPriority(filteredDrivers);

    if (!mounted) return null;

    return (
        <div className="p-8 space-y-8 animate-fade-in text-[var(--text-primary)] relative z-10">
            {/* Ambient Background Layer */}
            <div className="ambient-glow-blue" />

            {/* Header & Health Hero */}
            <div className="flex flex-col md:flex-row gap-6 items-stretch">
                {/* Hero Card */}
                <div className="flex-1 glass-panel p-6 overflow-hidden relative group">
                    <div className="absolute inset-0 bg-blue-600/10 mix-blend-overlay group-hover:bg-blue-600/20 transition-colors duration-500"></div>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

                    <div className="relative z-10 h-full flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h2 className="text-2xl font-bold font-heading text-[var(--text-primary)] flex items-center gap-2">
                                        <Truck className="w-6 h-6 text-blue-400" />
                                        Fleet Health
                                    </h2>
                                    <p className="text-[var(--text-muted)] text-sm">Real-time status overview</p>
                                </div>
                                <div className="px-3 py-1 bg-blue-500/20 border border-blue-500/30 rounded-full text-blue-400 text-xs font-semibold animate-pulse-slow">
                                    LIVE MONITORING
                                </div>
                            </div>

                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
                                <div className="p-4 rounded-xl bg-[var(--glass-surface)] border border-[var(--glass-border)] flex flex-col items-center justify-center hover:bg-white/5 transition-colors">
                                    <span className="text-3xl font-bold text-white">{drivers.length}</span>
                                    <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider mt-1">Total Drivers</span>
                                </div>
                                <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 flex flex-col items-center justify-center hover:bg-green-500/20 transition-colors">
                                    <span className="text-3xl font-bold text-green-400">{activeDrivers.length}</span>
                                    <span className="text-xs text-green-300/70 uppercase tracking-wider mt-1">Active</span>
                                </div>
                                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex flex-col items-center justify-center hover:bg-amber-500/20 transition-colors">
                                    <span className="text-3xl font-bold text-amber-400">{driversAtRisk}</span>
                                    <span className="text-xs text-amber-300/70 uppercase tracking-wider mt-1">At Risk</span>
                                </div>
                                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex flex-col items-center justify-center hover:bg-red-500/20 transition-colors shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                                    <span className="text-3xl font-bold text-red-400">{violationDrivers.length}</span>
                                    <span className="text-xs text-red-300/70 uppercase tracking-wider mt-1">Violations</span>
                                </div>
                            </div>
                        </div>

                        {/* Progress Bar (Aggregate) */}
                        <div className="mt-8">
                            <div className="flex justify-between text-xs mb-2">
                                <span className="text-[var(--text-muted)]">Fleet Utilization</span>
                                <span className="text-white font-mono">{(activeDrivers.length / (drivers.length || 1) * 100).toFixed(0)}%</span>
                            </div>
                            <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-blue-500 relative overflow-hidden"
                                    style={{ width: `${(activeDrivers.length / (drivers.length || 1) * 100)}%` }}
                                >
                                    <div className="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2s_infinite]"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions Panel */}
                <div className="w-full md:w-80 glass-panel p-6 flex flex-col gap-4">
                    <h3 className="font-semibold text-[var(--text-primary)] mb-2 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-blue-400" />
                        Quick Actions
                    </h3>

                    <button
                        onClick={() => router.push('/drivers/verify')}
                        className="w-full p-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition-all shadow-lg shadow-blue-900/20 flex items-center justify-between group">
                        <span className="flex items-center gap-3">
                            <ShieldCheck className="w-5 h-5" />
                            Verify Logs
                        </span>
                        <ChevronRight className="w-4 h-4 opacity-50 group-hover:translate-x-1 transition-transform" />
                    </button>

                    <button
                        onClick={() => router.push('/drivers')}
                        className="w-full p-4 rounded-xl bg-[var(--bg-tertiary)] hover:bg-[var(--glass-surface)] border border-[var(--glass-border)] text-[var(--text-primary)] font-medium transition-all flex items-center justify-between group hover:border-blue-500/30">
                        <span className="flex items-center gap-3">
                            <Users className="w-5 h-5 text-blue-400" />
                            Manage Drivers
                        </span>
                        <ChevronRight className="w-4 h-4 opacity-50 group-hover:translate-x-1 transition-transform" />
                    </button>

                    <button
                        onClick={() => setFilter('violations')}
                        className="w-full p-4 rounded-xl bg-[var(--bg-tertiary)] hover:bg-[var(--glass-surface)] border border-[var(--glass-border)] text-[var(--text-primary)] font-medium transition-all flex items-center justify-between group hover:border-amber-500/30">
                        <span className="flex items-center gap-3">
                            <AlertCircle className="w-5 h-5 text-amber-400" />
                            Review Violations
                        </span>
                        <div className="px-2 py-0.5 bg-amber-500/20 text-amber-400 text-xs rounded-full border border-amber-500/20">
                            {violationDrivers.length}
                        </div>
                    </button>

                    <div className="mt-auto pt-4 border-t border-[var(--glass-border)] text-center">
                        <span className="text-xs text-[var(--text-muted)]">Last synced: Just now</span>
                    </div>
                </div>
            </div>

            {/* Main Driver Grid - Full Width Now */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-[var(--text-primary)]">Driver Fleet ({drivers.length})</h2>

                    {/* Filter Tabs */}
                    <div className="flex bg-[var(--bg-secondary)] p-1 rounded-lg border border-[var(--border-primary)]">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${filter === 'all' ? 'bg-white dark:bg-slate-800 text-blue-600 shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setFilter('active')}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${filter === 'active' ? 'bg-white dark:bg-slate-800 text-green-600 shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
                        >
                            Active
                        </button>
                        <button
                            onClick={() => setFilter('violations')}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${filter === 'violations' ? 'bg-white dark:bg-slate-800 text-red-600 shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
                        >
                            Violations
                        </button>
                    </div>
                </div>

                {loading && drivers.length === 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <CardSkeleton key={i} />)}
                    </div>
                ) : displayedDrivers.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {displayedDrivers.map(d => (
                            <div key={d.driver_id} onClick={() => router.push(`/drivers/${d.driver_id}`)} className="cursor-pointer transition-transform hover:-translate-y-1">
                                <DriverCard driver={d} />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 border-2 border-dashed border-[var(--border-primary)] rounded-2xl">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                            <Truck className="w-8 h-8 text-slate-400" />
                        </div>
                        <h3 className="text-lg font-medium text-[var(--text-primary)] mb-2">
                            {filter !== 'all' ? 'No Drivers Match Filter' : 'No Drivers Active'}
                        </h3>
                        <p className="text-[var(--text-muted)] max-w-md mx-auto">
                            {filter !== 'all'
                                ? 'Try changing the filter to see more drivers.'
                                : 'Connect your ELD provider to begin monitoring driver compliance in real-time.'}
                        </p>
                        {filter !== 'all' && (
                            <button
                                onClick={() => setFilter('all')}
                                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                            >
                                Show All Drivers
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Last Updated Footer */}
            <div className="flex justify-end text-xs text-[var(--text-muted)] gap-2">
                <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
            </div>
        </div>
    );
}

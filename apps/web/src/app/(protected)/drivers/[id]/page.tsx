"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { API_BASE } from '@/lib/api';
import {
    ArrowLeft, Clock, ShieldAlert, CheckCircle, Truck,
    Calendar, MapPin, AlertTriangle, FileText, ChevronDown, ChevronUp,
    AlertCircle, HelpCircle
} from 'lucide-react';
import { getPlainLanguageViolation, getSeverityBadgeClass } from '@/lib/violations';
import { cn } from '@/lib/utils';

export default function DriverDetailsPage() {
    const { id } = useParams();
    const router = useRouter();
    const { token } = useAuth();

    // State
    const [driver, setDriver] = useState<any>(null);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [logs, setLogs] = useState<any[]>([]);
    const [violations, setViolations] = useState<any[]>([]);

    // Auto-fetch data on mount
    useEffect(() => {
        if (!token || !id) return;

        const fetchData = async () => {
            setLoading(true);
            try {
                // 1. Get Driver Basic Info + Realtime HOS (Enriched)
                // We use the main /drivers endpoint because it returns:
                // a) Normalized DriverState objects (guaranteed driver_id)
                // b) Pre-fetched HOS data (external_* fields) in parallel

                const driverRes = await fetch(`${API_BASE}/drivers`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!driverRes.ok) throw new Error("Failed to fetch fleet");

                const allDrivers = await driverRes.json();
                const currentDriver = allDrivers.find((d: any) => d.driver_id === id || d.driver_id === String(id));

                if (currentDriver) {
                    setDriver(currentDriver);
                } else {
                    setError("Driver not found in active fleet.");
                }

                // 2. Auto-run Analysis for Last 8 Days
                const today = new Date();
                const cycleStart = new Date(today.getTime() - 8 * 24 * 60 * 60 * 1000);

                const verifyRes = await fetch(`${API_BASE}/verify`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        driver_id: String(id),
                        start_date: cycleStart.toISOString().slice(0, 10),
                        end_date: today.toISOString().slice(0, 10)
                    })
                });

                if (verifyRes.ok) {
                    const data = await verifyRes.json();
                    setStats(data);
                    setLogs(data.logs || []);
                    setViolations(data.violations || []);
                } else {
                    console.error("Failed to fetch history");
                }

            } catch (e) {
                console.error(e);
                setError("Failed to load driver details.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [token, id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[var(--bg-secondary)] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-[var(--text-muted)] animate-pulse">Loading Driver Profile...</p>
                </div>
            </div>
        );
    }

    if (!driver && !loading) {
        return (
            <div className="p-8">
                <button onClick={() => router.back()} className="flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] mb-4">
                    <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-200">
                    Driver not found or access denied.
                </div>
            </div>
        );
    }

    // Calculations for Clocks (using external or fallback)
    const hasExternal = driver.external_drive_remaining_sec !== undefined;
    const driveLimit = 11;
    const shiftLimit = 14;
    const cycleLimit = 70;

    const driveRem = hasExternal ? (driver.external_drive_remaining_sec / 3600) : (11 - (driver.shift_drive_time_sec / 3600));
    const shiftRem = hasExternal ? (driver.external_shift_remaining_sec / 3600) : (14 - (driver.shift_on_duty_sec / 3600));
    const cycleRem = hasExternal ? (driver.external_cycle_remaining_sec / 3600) : (70 - (driver.cycle_on_duty_sec / 3600));

    // Formatter
    const fmtTime = (hours: number) => {
        const h = Math.floor(hours);
        const m = Math.floor((hours - h) * 60);
        return `${h}h ${m}m`;
    };

    const getClockColor = (rem: number, limit: number) => {
        if (rem < 0) return 'text-red-500';
        if (rem < 1) return 'text-orange-500';
        return 'text-blue-500';
    };

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
            {/* Header / Nav */}
            <div className="flex items-center gap-4 border-b border-[var(--border-primary)] pb-6">
                <button
                    onClick={() => router.push('/dashboard')}
                    className="p-2 hover:bg-[var(--bg-tertiary)] rounded-full transition-colors text-[var(--text-muted)]"
                >
                    <ArrowLeft className="w-6 h-6" />
                </button>
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-primary)]">{driver.full_name}</h1>
                    <div className="flex items-center gap-3 text-sm text-[var(--text-muted)] mt-1">
                        <span className="font-mono bg-[var(--bg-tertiary)] px-2 py-0.5 rounded text-xs">ID: {driver.driver_id}</span>
                        <span className="flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${['DR', 'ON'].includes(driver.current_status?.substring(0, 2)) ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]' : 'bg-slate-400'}`}></span>
                            <span className="font-medium">{driver.current_status}</span>
                        </span>
                        <span className="text-[var(--text-muted)]">• Last Active: {new Date(driver.last_status_change).toLocaleString()}</span>
                    </div>
                </div>
            </div>

            {/* Real-Time Clocks Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Drive Clock */}
                <ClockCard
                    title="Drive Time Remaining"
                    remaining={driveRem}
                    limit={11}
                    icon={<Truck className="w-6 h-6" />}
                    bgClass="bg-[var(--bg-primary)]"
                />

                {/* Shift Clock */}
                <ClockCard
                    title="Shift Remaining"
                    remaining={shiftRem}
                    limit={14}
                    icon={<Clock className="w-6 h-6" />}
                    bgClass="bg-[var(--bg-primary)]"
                />

                {/* Cycle Clock */}
                <ClockCard
                    title="Cycle Remaining (70h)"
                    remaining={cycleRem}
                    limit={70}
                    icon={<Calendar className="w-6 h-6" />}
                    bgClass="bg-[var(--bg-primary)]"
                    isCycle={true}
                />
            </div>

            {/* Content: Violations & Logs */}
            <div className="space-y-8">

                {/* Violations Section */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                            <ShieldAlert className="w-5 h-5 text-red-500" />
                            Recent Violations
                        </h2>
                        {violations.length > 0 && (
                            <span className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs px-2.5 py-1 rounded-full font-bold">
                                {violations.length} Issues
                            </span>
                        )}
                    </div>

                    <div className="bg-[var(--bg-primary)] rounded-xl border border-[var(--border-primary)] shadow-sm overflow-hidden">
                        <div className="bg-[var(--bg-tertiary)] px-6 py-4 border-b border-[var(--border-primary)] flex justify-between items-center">
                            <h3 className="font-bold text-[var(--text-primary)]">Violation Log (8 Days)</h3>
                            {violations.length === 0 && (
                                <span className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm font-medium">
                                    <CheckCircle className="w-4 h-4" /> All Clear
                                </span>
                            )}
                        </div>
                        {violations.length === 0 ? (
                            <div className="p-12 text-center text-[var(--text-muted)] text-sm">No violations detected in this period.</div>
                        ) : (
                            <div className="max-h-[700px] overflow-y-auto">
                                {groupViolationsWithLogs(violations, logs).map((group, idx) => (
                                    <div key={idx} className="border-b last:border-b-0 border-[var(--border-primary)]">
                                        {/* Date Header */}
                                        <div className="bg-[var(--bg-secondary)] px-6 py-2 text-sm font-bold text-[var(--text-secondary)] flex justify-between items-center font-mono">
                                            <div className="flex items-center gap-3">
                                                <span>{driver.driver_id} (Driver)</span>
                                                {group.items.some((item: any) => item.log?.meta?.is_shift_start) && (
                                                    <span className="flex items-center gap-1 bg-blue-600 text-white px-2 py-0.5 rounded text-[10px] uppercase tracking-wider animate-pulse">
                                                        Shift Start
                                                    </span>
                                                )}
                                            </div>
                                            <span>{group.date}</span>
                                        </div>

                                        {/* Violation Items */}
                                        <div className="p-4 space-y-4">
                                            {group.items.map((item: any, j: number) => (
                                                <ViolationItem key={j} item={item} />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Logs Section */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                            <FileText className="w-5 h-5 text-blue-500" />
                            Processed Logs
                        </h2>
                    </div>

                    <div className="bg-[var(--bg-primary)] rounded-xl border border-[var(--border-primary)] shadow-sm overflow-hidden">
                        <div className="max-h-[800px] overflow-y-auto">
                            {Object.entries(logs.reduce((groups: any, log: any) => {
                                const date = log.timestamp_display ? log.timestamp_display.split(' ')[0] : 'Unknown Date';
                                if (!groups[date]) groups[date] = [];
                                groups[date].push(log);
                                return groups;
                            }, {})).sort(([d1], [d2]) => d2.localeCompare(d1)) // Sort Descending
                                .map(([date, dayLogs]: [string, any], dayIndex) => (
                                    <div key={dayIndex} className="bg-[var(--bg-primary)]">
                                        {/* Daily Header */}
                                        <div className="bg-[var(--bg-tertiary)] px-6 py-3 border-y border-[var(--border-primary)] flex items-center gap-2 sticky top-0 backdrop-blur-sm z-10">
                                            <Calendar className="w-4 h-4 text-[var(--text-muted)]" />
                                            <span className="text-sm font-bold text-[var(--text-primary)] font-mono">{date}</span>
                                            <span className="text-xs text-[var(--text-muted)] font-medium font-mono">({dayLogs.length} events)</span>
                                        </div>

                                        {/* Daily Logs Table */}
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm text-left">
                                                <thead className="text-xs text-[var(--text-muted)] font-semibold uppercase tracking-wider border-b border-[var(--border-primary)]">
                                                    <tr>
                                                        <th className="px-6 py-3 w-32">Time</th>
                                                        <th className="px-6 py-3 w-24">Status</th>
                                                        <th className="px-6 py-3">Location</th>
                                                        <th className="px-6 py-3 w-24 text-right">Odo</th>
                                                        <th className="px-6 py-3 w-24 text-right">Eng.</th>
                                                        <th className="px-6 py-3 w-32 text-right">Duration</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-[var(--border-primary)]">
                                                    {dayLogs.map((log: any, i: number) => {
                                                        const isViolation = violations.some((v: any) => v.event_id === log.event_id);
                                                        return (
                                                            <tr key={i} className={`transition-colors group ${isViolation ? 'bg-red-50/50 dark:bg-red-900/10 hover:bg-red-50 dark:hover:bg-red-900/20' : 'hover:bg-[var(--bg-secondary)]'}`}>
                                                                <td className="px-6 py-3 whitespace-nowrap font-mono text-[var(--text-secondary)] text-xs flex items-center gap-1">
                                                                    {log.meta?.is_shift_start && <span title="Shift Start">⭐</span>}
                                                                    <span>
                                                                        {log.timestamp_display.split(' ').slice(1, 4).join(' ')}
                                                                        <span className="ml-1 text-[var(--text-muted)]">{log.timestamp_display.split(' ').slice(4).join(' ')}</span>
                                                                    </span>
                                                                </td>
                                                                <td className="px-6 py-3 whitespace-nowrap">
                                                                    <span className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide border
                                                                    ${log.type === 'DR' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800' :
                                                                            log.type === 'SB' ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-900/20 dark:text-indigo-400 dark:border-indigo-800' :
                                                                                log.type === 'OFF' ? 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border-[var(--border-primary)]' :
                                                                                    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800'}
                                                                `}>
                                                                        {log.type}
                                                                    </span>
                                                                </td>
                                                                <td className="px-6 py-3 text-[var(--text-secondary)] max-w-xs truncate text-xs flex items-center gap-1.5">
                                                                    {isViolation && <ShieldAlert className="w-3 h-3 text-red-500 shrink-0" />}
                                                                    {log.location?.description || `${log.location?.lat}, ${log.location?.lon}`}
                                                                </td>
                                                                <td className="px-6 py-3 text-[var(--text-muted)] text-right font-mono text-xs tabular-nums tracking-tight">
                                                                    {log.odometer_miles?.toFixed(1) || '-'}
                                                                </td>
                                                                <td className="px-6 py-3 text-[var(--text-muted)] text-right font-mono text-xs tabular-nums tracking-tight">
                                                                    {log.engine_hours?.toFixed(1) || '-'}
                                                                </td>
                                                                <td className="px-6 py-3 text-right font-mono text-xs tabular-nums text-[var(--text-primary)]">
                                                                    {log.calculated_duration_sec ? (
                                                                        <span className="font-medium">
                                                                            {Math.floor(log.calculated_duration_sec / 3600)}h
                                                                            <span className="opacity-50 mx-0.5 text-[var(--text-muted)]">:</span>
                                                                            {Math.floor((log.calculated_duration_sec % 3600) / 60).toString().padStart(2, '0')}m
                                                                            <span className="opacity-50 mx-0.5 text-[var(--text-muted)]">:</span>
                                                                            {Math.floor(log.calculated_duration_sec % 60).toString().padStart(2, '0')}s
                                                                        </span>
                                                                    ) : <span className="text-[var(--text-muted)]">-</span>}
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                ))}

                            {logs.length === 0 && (
                                <div className="p-16 text-center text-[var(--text-muted)]">
                                    <div className="w-16 h-16 bg-[var(--bg-tertiary)] rounded-full flex items-center justify-center mx-auto mb-4">
                                        <FileText className="w-8 h-8 opacity-40" />
                                    </div>
                                    No logs available for this period.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

// --- Sub-Components ---

function ViolationItem({ item }: { item: any }) {
    const plainLanguage = getPlainLanguageViolation(item.violation.rule_id, item.violation.description);
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="p-6 bg-[var(--bg-primary)] hover:bg-[var(--bg-secondary)] transition-colors group border-l-4 border-transparent hover:border-blue-500 shadow-sm rounded-r-lg border border-[var(--border-primary)]">
            {/* Header: Time, Location, Severity */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 gap-3">
                <div className="flex items-center gap-3">
                    <span className="font-mono text-blue-700 dark:text-blue-300 font-bold bg-blue-100 dark:bg-blue-900/50 px-2.5 py-1 rounded text-sm">
                        {item.log?.timestamp_display ?
                            item.log.timestamp_display.split(' ').slice(1, 4).join(' ') :
                            'Unknown Time'}
                    </span>
                    <span className="text-[var(--text-secondary)] text-sm flex items-center gap-1 font-medium">
                        <MapPin className="w-3.5 h-3.5 opacity-50" />
                        {item.log?.location?.description || 'Unknown Location'}
                    </span>
                </div>
                <span className={cn(
                    'text-xs font-bold uppercase px-3 py-1 rounded-full border shadow-sm',
                    getSeverityBadgeClass(plainLanguage.severity)
                )}>
                    {plainLanguage.severity}
                </span>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left: Violation Details */}
                <div className="space-y-2">
                    <div className="flex items-start gap-3">
                        <div className="mt-1 p-1.5 bg-red-100 dark:bg-red-900/40 rounded-full text-red-600 dark:text-red-400 shrink-0">
                            <AlertCircle className="w-5 h-5" />
                        </div>
                        <div>
                            <h4 className="text-[var(--text-primary)] font-bold text-base leading-tight">
                                {plainLanguage.title}
                            </h4>
                            <p className="text-[var(--text-secondary)] text-sm mt-2 leading-relaxed font-medium">
                                {plainLanguage.explanation}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Right: Action Recommendation */}
                <div className="bg-[var(--status-info-bg)] border border-[var(--color-info)]/20 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                        <HelpCircle className="w-5 h-5 text-[var(--color-info)] mt-0.5 shrink-0" />
                        <div>
                            <p className="text-xs font-bold text-[var(--color-info)] uppercase tracking-wide mb-1 opacity-80">
                                Recommended Action
                            </p>
                            <p className="text-sm font-medium text-[var(--text-primary)] leading-relaxed">
                                {plainLanguage.action}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Technical Details Toggle */}
            <div className="mt-4 flex items-center gap-4 border-t border-[var(--border-primary)] pt-3">
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center gap-1.5 transition-colors px-2 py-1 -ml-2 rounded hover:bg-[var(--bg-tertiary)]"
                >
                    {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    {expanded ? 'Hide' : 'Show'} technical details
                </button>
            </div>

            {expanded && (
                <div className="mt-3 p-4 bg-[var(--bg-tertiary)] rounded-lg border border-[var(--border-primary)] text-xs font-mono text-[var(--text-secondary)] animate-in fade-in slide-in-from-top-1 duration-200 shadow-inner">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <span className="block text-[var(--text-muted)] mb-1 font-bold">Rule ID</span>
                            <span className="font-semibold text-[var(--text-primary)]">{item.violation.rule_id}</span>
                        </div>
                        <div>
                            <span className="block text-[var(--text-muted)] mb-1 font-bold">Event ID</span>
                            <span className="font-semibold text-[var(--text-primary)]">{item.violation.event_id}</span>
                        </div>
                        <div className="sm:col-span-3 border-t border-[var(--border-primary)] pt-3 mt-1">
                            <span className="block text-[var(--text-muted)] mb-1 font-bold">Original Description</span>
                            <span className="text-[var(--text-primary)]">{item.violation.description}</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function ClockCard({ title, remaining, limit, icon, bgClass, isCycle }: any) {
    // Determine color
    const isAlert = remaining < 0;
    const isWarn = remaining < 1 && !isAlert;

    // Calculate progress (clamped 0-100)
    const progress = Math.min(100, Math.max(0, ((limit - remaining) / limit) * 100));
    // For countdown view: full bar = used time.
    // Usually user wants to see "Remaining" bar.
    // Let's invert: Width = Remaining %.
    const remPercent = Math.min(100, Math.max(0, (remaining / limit) * 100));

    // Colors
    const barColor = isAlert ? 'bg-red-500' : isWarn ? 'bg-orange-500' : isCycle ? 'bg-orange-500' : 'bg-blue-500';
    const textColor = isAlert ? 'text-red-600 dark:text-red-400' : isWarn ? 'text-orange-600 dark:text-orange-400' : isCycle ? 'text-orange-600 dark:text-orange-400' : 'text-blue-600 dark:text-blue-400';

    const fmtTime = (hours: number) => {
        const h = Math.floor(hours);
        const m = Math.floor((hours - h) * 60);
        return `${h}h ${m}m`;
    };

    return (
        <div className={`${bgClass} p-6 rounded-2xl border border-[var(--border-primary)] shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow`}>
            <div className="flex justify-between items-start mb-4 relative z-10">
                <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">{title}</h3>
                <div className={`p-2 rounded-lg ${isAlert ? 'bg-red-100 text-red-600' : 'bg-[var(--bg-tertiary)] text-[var(--text-muted)]'}`}>
                    {icon}
                </div>
            </div>

            <div className={`text-5xl font-bold font-mono tracking-tight mb-6 ${textColor} relative z-10`}>
                {fmtTime(remaining)}
            </div>

            <div className="w-full bg-[var(--bg-tertiary)] h-2 rounded-full overflow-hidden relative z-10">
                <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${remPercent}%` }}
                ></div>
            </div>

            <div className="flex justify-between mt-2 text-[10px] font-medium text-[var(--text-muted)] relative z-10">
                <span>0h</span>
                <span>{limit}h Limit</span>
            </div>

            <div className="absolute -bottom-6 -right-6 text-[var(--text-primary)] opacity-[0.03] transform rotate-12 group-hover:scale-110 transition-transform duration-500">
                {icon && <div className="[&>svg]:w-32 [&>svg]:h-32">{icon}</div>}
            </div>
        </div>
    );
}

// Helper: Group items by Date
function groupViolationsWithLogs(violations: any[], logs: any[]) {
    const acc: any[] = [];
    const logMap = new Map(logs.map((l: any) => [l.event_id, l]));

    violations.forEach(v => {
        const log = logMap.get(v.event_id);
        const dateKey = log && log.timestamp_display ? log.timestamp_display.substring(0, 10) : 'Unknown Date';

        let group = acc.find(g => g.date === dateKey);
        if (!group) {
            group = { date: dateKey, items: [] };
            acc.push(group);
        }
        group.items.push({ violation: v, log: log });
    });

    return acc.sort((a, b) => b.date.localeCompare(a.date));
}


import React from 'react';
import { DriverState } from '@/lib/api';
import { AlertTriangle, Clock, Truck, UserX, Ban, TrendingUp, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
    driver: DriverState;
}

export function DriverCard({ driver }: Props) {
    // Conversions & Data Sourcing
    const driveHours = driver.shift_drive_time_sec / 3600;
    const dutyHours = driver.shift_on_duty_sec / 3600;

    const hasExternal = driver.external_drive_remaining_sec !== undefined && driver.external_drive_remaining_sec !== null;
    const driveRemaining = hasExternal ? (driver.external_drive_remaining_sec! / 3600) : (11 - driveHours);
    const shiftRemaining = hasExternal ? (driver.external_shift_remaining_sec! / 3600) : (14 - dutyHours);

    // Percentages & Labels
    // We favor external ELD data for both text labels and visual bars to ensure parity with the details page
    const usedDriveHours = hasExternal ? Math.max(0, 11 - driveRemaining) : driveHours;
    const usedDutyHours = hasExternal ? Math.max(0, 14 - shiftRemaining) : dutyHours;

    const drivePercent = Math.min(Math.max((usedDriveHours / 11) * 100, 0), 100);
    const dutyPercent = Math.min(Math.max((usedDutyHours / 14) * 100, 0), 100);

    // Status checks
    const isDriving = driver.current_status === 'DR' || driver.current_status === 'DRIVING';
    const isResting = driver.current_status === 'SB' || driver.current_status === 'OFF';

    // Violation & Risk Checks
    const isSessionError = isDriving && (!driver.is_logged_in || !driver.is_engine_on);
    const isOverLimit = driveRemaining < 0 || shiftRemaining < 0; // Negative remaining means violation
    const isAtRisk = driveRemaining < 1 || shiftRemaining < 1; // Less than 1h remaining

    // Determine overall status badge
    const getStatusBadge = () => {
        if (isOverLimit) {
            return {
                label: 'VIOLATION',
                icon: Ban,
                className: 'bg-red-500/10 text-red-400 border border-red-500/20 backdrop-blur-sm shadow-[0_0_10px_rgba(239,68,68,0.2)]'
            };
        }
        if (isAtRisk) {
            return {
                label: 'AT RISK',
                icon: AlertTriangle,
                className: 'bg-amber-500/10 text-amber-400 border border-amber-500/20 backdrop-blur-sm shadow-[0_0_10px_rgba(245,158,11,0.2)]'
            };
        }
        if (isDriving) {
            return {
                label: 'DRIVING',
                icon: Truck,
                className: 'bg-green-500/10 text-green-400 border border-green-500/20 backdrop-blur-sm shadow-[0_0_10px_rgba(34,197,94,0.2)] animate-pulse-slow'
            };
        }
        if (isResting) {
            return {
                label: 'RESTING',
                icon: Moon,
                className: 'bg-slate-500/10 text-slate-400 border border-slate-500/20 backdrop-blur-sm'
            };
        }
        return {
            label: 'ACTIVE',
            icon: TrendingUp,
            className: 'bg-blue-500/10 text-blue-400 border border-blue-500/20 backdrop-blur-sm shadow-[0_0_10px_rgba(59,130,246,0.2)]'
        };
    };

    const statusBadge = getStatusBadge();
    const StatusIcon = statusBadge.icon;

    // Progress bar color and animation logic
    const getProgressStyle = (percent: number, overLimit: boolean) => {
        if (overLimit) {
            return {
                color: 'bg-red-500',
                className: 'progress-pulse-fast'
            };
        }
        if (percent >= 95) {
            return {
                color: 'bg-red-500',
                className: 'progress-pulse-fast'
            };
        }
        if (percent >= 80) {
            return {
                color: 'bg-amber-500',
                className: 'progress-pulse'
            };
        }
        return {
            color: 'bg-blue-500',
            className: ''
        };
    };

    const driveStyle = getProgressStyle(drivePercent, driveHours > 11);
    const dutyStyle = getProgressStyle(dutyPercent, dutyHours > 14);

    return (
        <div className={cn(
            'p-5 glass-panel transition-all duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)] hover:-translate-y-1',
            isOverLimit && 'ring-1 ring-red-500 border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.15)] bg-red-500/5'
        )}>
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="font-bold text-lg font-heading text-[var(--text-primary)] mb-1 tracking-tight">
                        {driver.full_name || driver.driver_id}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">Driver #{driver.driver_id}</p>
                </div>
                <div className="flex flex-col gap-2 items-end">
                    {/* Primary Status Badge */}
                    <span className={cn(
                        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wide',
                        statusBadge.className
                    )}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        {statusBadge.label}
                    </span>

                    {/* Session Error Badge */}
                    {isSessionError && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300">
                            <UserX className="w-3 h-3" /> SESSION ERR
                        </span>
                    )}
                </div>
            </div>

            {/* Progress Bars */}
            <div className="space-y-4">
                {/* 11 Hour Drive Clock */}
                <div>
                    <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-[var(--text-secondary)] font-medium">Drive Time (11h)</span>
                        <span className={cn(
                            'font-semibold',
                            usedDriveHours > 11 ? 'text-red-600 dark:text-red-400' :
                                drivePercent >= 80 ? 'text-amber-600 dark:text-amber-400' :
                                    'text-[var(--text-primary)]'
                        )}>
                            {usedDriveHours.toFixed(1)}h
                        </span>
                    </div>
                    <div className="h-2.5 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                        <div
                            className={cn(
                                'h-full transition-all duration-500 rounded-full',
                                driveStyle.color,
                                driveStyle.className
                            )}
                            style={{ width: `${drivePercent}%` }}
                        />
                    </div>
                </div>

                {/* 14 Hour Duty Window */}
                <div>
                    <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-[var(--text-secondary)] font-medium">Duty Window (14h)</span>
                        <span className={cn(
                            'font-semibold',
                            usedDutyHours > 14 ? 'text-red-600 dark:text-red-400' :
                                dutyPercent >= 80 ? 'text-amber-600 dark:text-amber-400' :
                                    'text-[var(--text-primary)]'
                        )}>
                            {usedDutyHours.toFixed(1)}h
                        </span>
                    </div>
                    <div className="h-2.5 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                        <div
                            className={cn(
                                'h-full transition-all duration-500 rounded-full',
                                dutyStyle.color,
                                dutyStyle.className
                            )}
                            style={{ width: `${dutyPercent}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Pre-Trip Warning */}
            {!driver.shift_pre_trip_completed && isDriving && (
                <div className="mt-4 pt-3 border-t border-[var(--border-primary)] flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 font-medium">
                    <AlertTriangle className="w-3.5 h-3.5" /> No Pre-Trip Inspection
                </div>
            )}
        </div>
    );
}

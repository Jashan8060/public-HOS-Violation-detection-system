'use client';

import { cn } from '@/lib/utils';

interface SkeletonProps {
    className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
    return (
        <div className={cn('skeleton', className)} />
    );
}

export function CardSkeleton() {
    return (
        <div className="p-4 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)]">
            <div className="flex justify-between items-start mb-4">
                <div className="space-y-2">
                    <Skeleton className="h-5 w-28" />
                    <Skeleton className="h-4 w-16" />
                </div>
                <Skeleton className="h-6 w-6 rounded-full" />
            </div>
            <div className="space-y-3">
                <div>
                    <div className="flex justify-between mb-1">
                        <Skeleton className="h-3 w-24" />
                        <Skeleton className="h-3 w-12" />
                    </div>
                    <Skeleton className="h-2 w-full rounded-full" />
                </div>
                <div>
                    <div className="flex justify-between mb-1">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-3 w-12" />
                    </div>
                    <Skeleton className="h-2 w-full rounded-full" />
                </div>
            </div>
        </div>
    );
}

export function TableRowSkeleton() {
    return (
        <tr>
            <td className="px-4 py-3"><Skeleton className="h-4 w-24" /></td>
            <td className="px-4 py-3"><Skeleton className="h-6 w-16 rounded-full" /></td>
            <td className="px-4 py-3"><Skeleton className="h-4 w-40" /></td>
            <td className="px-4 py-3"><Skeleton className="h-4 w-16" /></td>
            <td className="px-4 py-3"><Skeleton className="h-4 w-16" /></td>
            <td className="px-4 py-3"><Skeleton className="h-4 w-20" /></td>
        </tr>
    );
}

export function SummaryCardSkeleton() {
    return (
        <div className="p-4 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] flex items-center justify-between">
            <div className="space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-8 w-16" />
            </div>
            <Skeleton className="h-10 w-10 rounded-full" />
        </div>
    );
}

export function ViolationSkeleton() {
    return (
        <div className="px-6 py-4 border-b border-[var(--border-primary)]">
            <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-3">
                    <Skeleton className="h-6 w-24 rounded" />
                    <Skeleton className="h-4 w-48" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <div className="pl-2 border-l-4 border-slate-200">
                <Skeleton className="h-4 w-full max-w-lg" />
            </div>
        </div>
    );
}

export function PageSkeleton() {
    return (
        <div className="space-y-6 animate-pulse">
            {/* Header */}
            <div className="flex justify-between items-center">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-10 w-32 rounded-lg" />
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <SummaryCardSkeleton />
                <SummaryCardSkeleton />
                <SummaryCardSkeleton />
                <SummaryCardSkeleton />
            </div>

            {/* Content Area */}
            <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] overflow-hidden">
                <div className="px-6 py-4 border-b border-[var(--border-primary)]">
                    <Skeleton className="h-6 w-32" />
                </div>
                <ViolationSkeleton />
                <ViolationSkeleton />
                <ViolationSkeleton />
            </div>
        </div>
    );
}

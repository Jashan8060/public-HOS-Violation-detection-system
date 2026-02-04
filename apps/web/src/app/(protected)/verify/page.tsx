"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ShieldAlert, Search, Calendar, CheckCircle, Download, FileText, ChevronDown, ChevronUp, AlertCircle, HelpCircle, MapPin } from 'lucide-react';
import { API_BASE } from '@/lib/api';
import { toast } from 'sonner';
import { getPlainLanguageViolation, getSeverityBadgeClass } from '@/lib/violations';
import { cn } from '@/lib/utils';


export default function VerifyPage() {
    const { token } = useAuth();
    const [drivers, setDrivers] = useState<any[]>([]);
    const [driverId, setDriverId] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [start, setStart] = useState('2025-12-20');
    const [end, setEnd] = useState('2025-12-23');
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);
    const [showLogs, setShowLogs] = useState(false);

    // Shipping Document Export Feature
    const [includeShippingDocs, setIncludeShippingDocs] = useState(false);
    const [showShippingModal, setShowShippingModal] = useState(false);
    const [exportFormat, setExportFormat] = useState<'csv' | 'text' | 'pdf' | null>(null);
    const [shippingDocs, setShippingDocs] = useState<Record<string, string>>({});

    // Fetch Drivers on Request (Debounced or on Focus)
    const fetchDrivers = async () => {
        if (drivers.length > 0) return;
        if (!token) return; // Don't fetch if not authenticated
        try {
            const res = await fetch(`${API_BASE}/drivers/external`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (res.ok) {
                setDrivers(await res.json());
            }
        } catch (e) { console.error(e); }
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!driverId) { setError("Please select a driver from the list."); return; }

        setLoading(true);
        setResult(null);
        setError('');

        try {
            const res = await fetch(`${API_BASE}/verify`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    driver_id: String(driverId),
                    start_date: start,
                    end_date: end
                })
            });

            if (!res.ok) throw new Error('Verification failed. Check inputs.');
            const data = await res.json();
            setResult(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const triggerServerDownload = (format: string, type: 'violations' | 'logs') => {
        console.log(`DEBUG: triggerServerDownload called for ${format} type=${type}`);
        if (!driverId) {
            alert("No driver selected");
            return;
        }

        // Find driver name
        const driverName = drivers.find(d => d.id.toString() === driverId.toString())?.name || driverId;
        const encodedName = encodeURIComponent(driverName);

        const url = `${API_BASE}/verify/export?driver_id=${driverId}&driver_name=${encodedName}&start_date=${start}&end_date=${end}&format=${format}&report_type=${type}`;
        console.log(`DEBUG: Navigating to ${url}`);
        window.open(url, '_self');
    };

    const handleExportCSV = () => {
        if (includeShippingDocs) {
            setExportFormat('csv');
            setShowShippingModal(true);
        } else {
            const driverName = drivers.find(d => d.id.toString() === driverId.toString())?.name || driverId;
            triggerServerDownload('csv', 'violations');
            toast.success('Violation report exported to CSV', {
                description: `${driverName} - ${start} to ${end}`
            });
        }
    };

    const handleExportText = () => {
        if (includeShippingDocs) {
            setExportFormat('text');
            setShowShippingModal(true);
        } else {
            const driverName = drivers.find(d => d.id.toString() === driverId.toString())?.name || driverId;
            triggerServerDownload('text', 'violations');
            toast.success('Violation report exported to text file', {
                description: `${driverName} - ${start} to ${end}`
            });
        }
    };

    const handleExportLogsCSV = () => {
        const driverName = drivers.find(d => d.id.toString() === driverId.toString())?.name || driverId;
        triggerServerDownload('csv', 'logs');
        toast.success('Raw logs exported to CSV', {
            description: `${driverName} - ${start} to ${end}`
        });
    };

    const handleExportLogsText = () => {
        const driverName = drivers.find(d => d.id.toString() === driverId.toString())?.name || driverId;
        triggerServerDownload('text', 'logs');
        toast.success('Raw logs exported to text file', {
            description: `${driverName} - ${start} to ${end}`
        });
    };

    const handleExportPDF = () => {
        if (includeShippingDocs) {
            setExportFormat('pdf');
            setShowShippingModal(true);
            return;
        }

        console.log("Starting PDF generation...");
        if (!result) return;

        const driverName = drivers.find(d => d.id.toString() === driverId.toString())?.name || driverId;

        try {
            const doc = new jsPDF();
            const driverName = drivers.find(d => d.id.toString() === driverId.toString())?.name || driverId;

            // Header - HOS Correction Report
            doc.setFillColor(30, 41, 59); // Slate 800
            doc.rect(0, 0, 210, 40, 'F');

            doc.setTextColor(255, 255, 255);
            doc.setFontSize(22);
            doc.text("HOS Correction Report", 14, 25);

            doc.setTextColor(0, 0, 0);
            doc.setFontSize(10);
            doc.text(`Driver:    ${driverName} (ID: ${driverId})`, 14, 50);
            doc.text(`Period:    ${start} to ${end}`, 14, 55);
            doc.text(`Violations: ${result.violation_count}`, 14, 60);
            doc.text(`Generated: ${new Date().toLocaleString()}`, 100, 50);

            // Violations Table - Correction Cards Style
            if (result.violations.length > 0) {
                doc.setFontSize(14);
                doc.text("Corrections Required", 14, 75);

                const violationData = result.violations.map((v: any) => {
                    // Find associated log to get time context
                    const log = result.logs.find((l: any) => l.event_id === v.event_id);
                    const ts = log?.timestamp_display || "?";
                    const loc = log?.location?.description || "Unknown Location";
                    const parts = ts.split(' ');
                    const dateStr = parts[0] || "";
                    const timeStr = parts.slice(1).join(' ') || "";

                    return [
                        dateStr,
                        timeStr,
                        loc,
                        v.rule_id,
                        v.severity.toUpperCase(),
                        v.description
                    ];
                });

                autoTable(doc, {
                    startY: 80,
                    head: [['Date', 'Time', 'Location', 'Rule', 'Severity', 'Correction Instruction']],
                    body: violationData,
                    theme: 'grid',
                    headStyles: { fillColor: [220, 38, 38] }, // Red Header
                    styles: { fontSize: 8 }, // Slightly smaller font to fit location
                    columnStyles: {
                        2: { cellWidth: 40 }, // Location
                        5: { cellWidth: 50 }  // Instructions
                    }
                });
            } else {
                doc.text("No violations found.", 14, 75);
            }

            // Logs Removed per user request - only Correction Report needed.
            doc.save(`hos_corrections_${driverId}.pdf`);

        } catch (e) {
            console.error("PDF Fail:", e);
            alert("PDF Generation failed. Please use CSV or Text export.");
        }
    };

    const handleExportWithShippingDocs = async () => {
        if (!exportFormat || !result) return;

        const driverName = drivers.find(d => d.id.toString() === driverId.toString())?.name || driverId;
        setShowShippingModal(false);

        try {
            const res = await fetch(`${API_BASE}/verify/export-with-docs`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    driver_id: String(driverId),
                    driver_name: driverName,
                    start_date: start,
                    end_date: end,
                    format: exportFormat,
                    shipping_docs: shippingDocs
                })
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({ detail: 'Unknown error' }));
                const errorMessage = errorData.detail || errorData.message || 'Export failed';
                throw new Error(errorMessage);
            }

            // Trigger download
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const ext = exportFormat === 'csv' ? '.csv' : exportFormat === 'pdf' ? '.pdf' : '.txt';
            a.download = `hos_corrections_${driverId}_${start}_to_${end}${ext}`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            toast.success(`Violation report exported to ${exportFormat.toUpperCase()}`, {
                description: `${driverName} - ${start} to ${end} (with shipping docs)`
            });

            // Reset state
            setShippingDocs({});
            setExportFormat(null);
        } catch (error: any) {
            console.error('Export error:', error);
            toast.error(error.message || 'Export failed. Please try again.');
        }
    };

    const filteredDrivers = drivers.filter(d =>
        d.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.id?.toString().includes(searchTerm)
    );

    return (
        <div className="p-8">
            {/* Page Header */}
            <header className="mb-8">
                <h1 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-3">
                    <ShieldAlert className="w-7 h-7 text-blue-600" />
                    HOS Verification
                </h1>
                <p className="text-[var(--text-muted)] mt-1">Historical compliance analysis and correction reports</p>
            </header>

            <div className="space-y-6">
                {/* Search & Inputs */}
                <div className="bg-[var(--bg-primary)] p-6 rounded-xl border border-[var(--border-primary)] space-y-6">
                    {/* Date Presets */}
                    <div className="flex flex-wrap gap-2 pb-4 border-b border-[var(--border-primary)]">
                        <span className="text-sm text-[var(--text-muted)] mr-2 self-center">Quick Select:</span>
                        <button
                            onClick={() => {
                                const today = new Date();
                                setStart(today.toISOString().slice(0, 10));
                                setEnd(today.toISOString().slice(0, 10));
                            }}
                            className="px-3 py-1.5 text-sm font-medium rounded-lg border border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors"
                        >
                            Today
                        </button>
                        <button
                            onClick={() => {
                                const today = new Date();
                                const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
                                setStart(weekAgo.toISOString().slice(0, 10));
                                setEnd(today.toISOString().slice(0, 10));
                            }}
                            className="px-3 py-1.5 text-sm font-medium rounded-lg border border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors"
                        >
                            Last 7 Days
                        </button>
                        <button
                            onClick={() => {
                                const today = new Date();
                                const twoWeeksAgo = new Date(today.getTime() - 14 * 24 * 60 * 60 * 1000);
                                setStart(twoWeeksAgo.toISOString().slice(0, 10));
                                setEnd(today.toISOString().slice(0, 10));
                            }}
                            className="px-3 py-1.5 text-sm font-medium rounded-lg border border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors"
                        >
                            Last 14 Days
                        </button>
                        <button
                            onClick={() => {
                                const today = new Date();
                                const cycleStart = new Date(today.getTime() - 8 * 24 * 60 * 60 * 1000);
                                setStart(cycleStart.toISOString().slice(0, 10));
                                setEnd(today.toISOString().slice(0, 10));
                            }}
                            className="px-3 py-1.5 text-sm font-medium rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
                        >
                            Current Cycle (8 Days)
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Driver Search */}
                        <div className="relative">
                            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Driver Search</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                                <input
                                    type="text"
                                    className="w-full pl-10 pr-4 py-2.5 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                                    placeholder="Search name or ID..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onFocus={() => { fetchDrivers(); setShowDropdown(true); }}
                                    onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                                />
                            </div>

                            {/* Dropdown */}
                            {showDropdown && filteredDrivers.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-1 bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-lg shadow-lg max-h-60 overflow-y-auto z-50">
                                    {filteredDrivers.map(d => (
                                        <div
                                            key={d.id}
                                            className="px-4 py-2.5 hover:bg-[var(--bg-tertiary)] cursor-pointer flex justify-between items-center"
                                            onMouseDown={(e) => {
                                                e.preventDefault();
                                                setDriverId(d.id);
                                                setSearchTerm(d.name || d.id);
                                                setShowDropdown(false);
                                            }}
                                        >
                                            <span className="font-medium text-[var(--text-primary)]">{d.name}</span>
                                            <span className="text-xs text-[var(--text-muted)]">ID: {d.id}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Date Range */}
                        <div>
                            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Start Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                                <input
                                    type="date"
                                    className="w-full pl-10 pr-4 py-2.5 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-[var(--text-primary)]"
                                    value={start}
                                    onChange={(e) => setStart(e.target.value)}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">End Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                                <input
                                    type="date"
                                    className="w-full pl-10 pr-4 py-2.5 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-[var(--text-primary)]"
                                    value={end}
                                    onChange={(e) => setEnd(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            onClick={handleVerify}
                            disabled={loading || !driverId}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Analyzing...
                                </>
                            ) : 'Run Verification Analysis'}
                        </button>
                    </div>
                </div>

                {/* Error Banner */}
                {error && (
                    <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 px-6 py-4 rounded-xl border border-red-200 dark:border-red-900 flex items-center gap-3">
                        <ShieldAlert className="w-5 h-5" />
                        {error}
                    </div>
                )}

                {/* Results Area */}
                {result && (
                    <div className="space-y-6">

                        {/* Summary Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="col-span-1 md:col-span-2 bg-white p-4 rounded-lg shadow-sm border flex items-center justify-between">
                                <div>
                                    <div className="text-xs text-slate-500 uppercase font-bold">Total Violations</div>
                                    <div className="text-2xl font-bold text-slate-800">{result.violation_count}</div>
                                </div>
                                <div className="h-10 w-10 bg-red-100 rounded-full flex items-center justify-center text-red-600">
                                    <ShieldAlert className="w-5 h-5" />
                                </div>
                            </div>
                            <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
                                <div className="text-xs text-slate-500 uppercase font-bold">Shift Drive Time</div>
                                <div className="text-2xl font-bold text-slate-800">
                                    {result.shift_drive_time_hours.toFixed(2)}h
                                </div>
                            </div>
                            <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
                                <div className="text-xs text-slate-500 uppercase font-bold">Cycle Total (8 Days)</div>
                                <div className="text-2xl font-bold text-slate-800">
                                    {result.cycle_total_hours.toFixed(2)}h
                                </div>
                            </div>
                        </div>

                        {/* Shipping Document Checkbox */}
                        <div className="flex items-center gap-2 mb-3">
                            <input
                                type="checkbox"
                                id="includeShippingDocs"
                                checked={includeShippingDocs}
                                onChange={(e) => setIncludeShippingDocs(e.target.checked)}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <label htmlFor="includeShippingDocs" className="text-sm text-slate-600 cursor-pointer select-none">
                                Include shipping document numbers in reports
                            </label>
                        </div>

                        {/* Export Actions */}
                        <div className="flex gap-2 w-full md:w-auto">
                            <button
                                onClick={handleExportCSV}
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-4 py-3 rounded-lg font-medium transition-colors"
                            >
                                <FileText className="w-4 h-4" />
                                <span>CSV</span>
                            </button>
                            <button
                                onClick={handleExportText}
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-slate-600 hover:bg-slate-700 text-white px-4 py-3 rounded-lg font-medium transition-colors"
                            >
                                <FileText className="w-4 h-4" />
                                <span>Text</span>
                            </button>
                            <button
                                onClick={handleExportPDF}
                                disabled={includeShippingDocs}
                                title={includeShippingDocs ? "PDF export not available with shipping documents" : ""}
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-red-600"
                            >
                                <Download className="w-4 h-4" />
                                <span>PDF Report</span>
                            </button>
                        </div>

                        {/* Violation List */}
                        <div className="bg-[var(--bg-primary)] rounded-xl shadow-sm border border-[var(--border-primary)] overflow-hidden">
                            <div className="bg-[var(--bg-tertiary)] px-6 py-4 border-b border-[var(--border-primary)] flex justify-between items-center">
                                <h3 className="font-bold text-[var(--text-primary)]">Violation Log</h3>
                                {result.violation_count === 0 && (
                                    <span className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm font-medium">
                                        <CheckCircle className="w-4 h-4" /> All Clear
                                    </span>
                                )}
                            </div>
                            {result.violations.length === 0 ? (
                                <div className="p-8 text-center text-[var(--text-muted)] text-sm">No violations detected in this period.</div>
                            ) : (
                                result.violations.reduce((acc: any[], v: any) => {
                                    // 1. Join with Log to get Time/Location
                                    const log = result.logs.find((l: any) => l.event_id === v.event_id);

                                    // 2. Group by Date
                                    const dateKey = log ? log.timestamp_display.substring(0, 10) : 'Unknown Date';
                                    let group = acc.find(g => g.date === dateKey);
                                    if (!group) {
                                        group = { date: dateKey, items: [] };
                                        acc.push(group);
                                    }
                                    group.items.push({ violation: v, log: log });
                                    return acc;
                                }, []).map((group: any, i: number) => (
                                    <div key={i} className="border-b last:border-b-0 border-[var(--border-primary)]">
                                        {/* Date Header */}
                                        <div className="bg-[var(--bg-secondary)] px-6 py-2 text-sm font-bold text-[var(--text-secondary)] flex justify-between items-center font-mono">
                                            <div className="flex items-center gap-3">
                                                <span>{result.driver_id} (Driver)</span>
                                                {group.items.some((item: any) => item.log?.meta?.is_shift_start) && (
                                                    <span className="flex items-center gap-1 bg-blue-600 text-white px-2 py-0.5 rounded text-[10px] uppercase tracking-wider animate-pulse">
                                                        Shift Start
                                                    </span>
                                                )}
                                            </div>
                                            <span>{group.date}</span>
                                        </div>

                                        {/* Violation Items */}
                                        <div className="divide-y divide-[var(--border-primary)]">
                                            {group.items.map((item: any, j: number) => (
                                                <ViolationItem key={j} item={item} />
                                            ))}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>


                        {/* Normalized Logs Table (Accordion-Style) */}
                        <div className="mt-8 border border-[var(--border-primary)] rounded-xl overflow-hidden bg-[var(--bg-primary)]">
                            <div
                                onClick={() => setShowLogs(!showLogs)}
                                className="w-full px-6 py-4 bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] 
                                           flex items-center justify-between transition-colors cursor-pointer"
                            >
                                <div className="flex items-center gap-3">
                                    <FileText className="w-5 h-5 text-[var(--text-secondary)]" />
                                    <span className="font-semibold text-[var(--text-primary)]">
                                        Raw Processed Logs
                                    </span>
                                    <span className="text-xs text-[var(--text-muted)] bg-[var(--bg-tertiary)] px-2 py-1 rounded">
                                        {result?.processed_logs?.length || result?.logs?.length || 0} events
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleExportLogsCSV(); }}
                                            className="text-xs px-2.5 py-1.5 bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] font-medium flex items-center gap-1"
                                        >
                                            <FileText className="w-3 h-3" /> CSV
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleExportLogsText(); }}
                                            className="text-xs px-2.5 py-1.5 bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] font-medium flex items-center gap-1"
                                        >
                                            <FileText className="w-3 h-3" /> Text
                                        </button>
                                    </div>
                                    {showLogs ? <ChevronUp className="w-5 h-5 text-[var(--text-secondary)]" /> : <ChevronDown className="w-5 h-5 text-[var(--text-secondary)]" />}
                                </div>
                            </div>

                            {showLogs && (
                                <div className="divide-y divide-[var(--border-primary)]">
                                    {Object.entries(result.logs.reduce((groups: any, log: any) => {
                                        const date = log.timestamp_display.split(' ')[0];
                                        if (!groups[date]) groups[date] = [];
                                        groups[date].push(log);
                                        return groups;
                                    }, {})).map(([date, logs]: [string, any], dayIndex) => (
                                        <div key={dayIndex} className="bg-[var(--bg-primary)]">
                                            {/* Date Header */}
                                            <div className="bg-[var(--bg-tertiary)] px-6 py-3 border-y border-[var(--border-primary)] flex items-center gap-2 sticky top-0 backdrop-blur-sm z-10">
                                                <Calendar className="w-4 h-4 text-[var(--text-muted)]" />
                                                <span className="text-sm font-bold text-[var(--text-primary)] font-mono">{date}</span>
                                                <span className="text-xs text-[var(--text-muted)] font-medium font-mono">({logs.length} events)</span>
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
                                                        {logs.map((log: any, i: number) => {
                                                            const isViolation = result.violations.some((v: any) => v.event_id === log.event_id);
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
                                </div>
                            )}
                        </div>

                    </div>
                )}
            </div>

            {/* Shipping Document Modal */}
            {showShippingModal && result && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[80vh] flex flex-col">
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-slate-200">
                            <h2 className="text-xl font-bold text-slate-900">Add Shipping Document Numbers</h2>
                            <p className="text-sm text-slate-700 mt-1">
                                Optionally enter shipping document numbers for violations to include in the export
                            </p>
                        </div>

                        {/* Modal Body - Scrollable Violation List */}
                        <div className="flex-1 overflow-y-auto px-6 py-4">
                            {(() => {
                                const formViolations = result.violations.filter((v: any) => v.rule_id === 'US_FORM_SHIPPING');

                                if (formViolations.length === 0) {
                                    return <p className="text-center text-slate-500 py-8">No shipping document violations found</p>;
                                }

                                return (
                                    <div className="space-y-4">
                                        {formViolations.map((violation: any, index: number) => {
                                            const log = result.logs.find((l: any) => l.event_id === violation.event_id);
                                            const timestamp = log?.timestamp_display || '?';

                                            return (
                                                <div key={`violation-${index}`} className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors">
                                                    <div className="flex items-start justify-between gap-4 mb-3">
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <span className={`px-2 py-0.5 rounded text-xs font-medium uppercase ${getSeverityBadgeClass(violation.severity)}`}>
                                                                    {violation.severity}
                                                                </span>
                                                                <span className="text-xs text-slate-700 font-medium">{timestamp}</span>
                                                            </div>
                                                            <p className="text-sm font-bold text-slate-900">{violation.rule_id}</p>
                                                            <p className="text-xs text-slate-700 mt-1">{violation.description.substring(0, 100)}...</p>
                                                        </div>
                                                    </div>


                                                    {/* Shipping Doc Input - Always show since we filtered for US_FORM_SHIPPING */}
                                                    <div>
                                                        <label className="block text-xs font-bold text-slate-800 mb-1">
                                                            Shipping Document # (Optional)
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={shippingDocs[violation.event_id] || ''}
                                                            onChange={(e) => setShippingDocs(prev => ({
                                                                ...prev,
                                                                [violation.event_id]: e.target.value
                                                            }))}
                                                            placeholder="e.g., BOL-12345, Invoice-98765"
                                                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                );
                            })()}
                        </div>

                        {/* Modal Footer */}
                        <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setShowShippingModal(false);
                                    setShippingDocs({});
                                    setExportFormat(null);
                                }}
                                className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 font-medium transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleExportWithShippingDocs}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                            >
                                Export {exportFormat?.toUpperCase()}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function ViolationItem({ item }: { item: any }) {
    const plainLanguage = getPlainLanguageViolation(item.violation.rule_id, item.violation.description);
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="p-6 bg-[var(--bg-primary)] hover:bg-[var(--bg-secondary)] transition-colors group border-l-4 border-transparent hover:border-blue-500 shadow-sm rounded-r-lg border border-[var(--border-primary)]">
            {/* Header: Time, Location, Severity */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 gap-3">
                <div className="flex items-center gap-3">
                    <span className="font-mono text-blue-700 dark:text-blue-300 font-bold bg-blue-100 dark:bg-blue-900/50 px-2.5 py-1 rounded text-sm">
                        {/* Safe check for timestamp_display */}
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

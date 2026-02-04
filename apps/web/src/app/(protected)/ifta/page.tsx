"use client";

import { useState } from 'react';
import { generateIFTAReport, IFTAReport, downloadIFTASchedule } from '@/lib/api';
import { UploadCloud, FileText, AlertTriangle, CheckCircle, Truck, Droplet, Download, Info, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export default function IftaPage() {
    const [mileageFiles, setMileageFiles] = useState<File[]>([]);
    const [fuelFiles, setFuelFiles] = useState<File[]>([]);
    const [startDate, setStartDate] = useState("2025-04-01");
    const [endDate, setEndDate] = useState("2025-06-30");
    const [loading, setLoading] = useState(false);
    const [report, setReport] = useState<IFTAReport | null>(null);
    const [error, setError] = useState("");
    const [progress, setProgress] = useState({ step: '', percent: 0 });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'miles' | 'fuel') => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            if (type === 'miles') setMileageFiles(files);
            else setFuelFiles(files);
        }
    };

    const runReport = async () => {
        if (mileageFiles.length === 0 && fuelFiles.length === 0) {
            setError("Please upload at least one relevant CSV.");
            toast.error('No files uploaded', {
                description: 'Please upload at least one CSV file'
            });
            return;
        }
        setLoading(true);
        setError("");
        setProgress({ step: 'Uploading files...', percent: 25 });

        try {
            setProgress({ step: 'Processing mileage data...', percent: 50 });
            const data = await generateIFTAReport(mileageFiles, fuelFiles, startDate, endDate);
            setProgress({ step: 'Calculating state allocations...', percent: 75 });
            setReport(data);
            setProgress({ step: 'Complete!', percent: 100 });

            toast.success('IFTA report generated successfully', {
                description: `${data.states?.length || 0} jurisdictions analyzed`
            });
        } catch (err: any) {
            setError(err.message || "An error occurred");
            toast.error('Failed to generate IFTA report', {
                description: err.message || 'Please check your CSV files'
            });
        } finally {
            setLoading(false);
            setTimeout(() => setProgress({ step: '', percent: 0 }), 1000);
        }
    };

    const handleDownload = async () => {
        if (!report) return;
        try {
            await downloadIFTASchedule(report);
        } catch (e) {
            alert("Download failed. See console.");
        }
    };

    const setQuarter = (quarter: 1 | 2 | 3 | 4) => {
        const year = new Date().getFullYear();
        const quarters = {
            1: { start: `${year}-01-01`, end: `${year}-03-31` },
            2: { start: `${year}-04-01`, end: `${year}-06-30` },
            3: { start: `${year}-07-01`, end: `${year}-09-30` },
            4: { start: `${year}-10-01`, end: `${year}-12-31` }
        };
        setStartDate(quarters[quarter].start);
        setEndDate(quarters[quarter].end);
    };

    return (
        <div className="p-8">
            {/* Page Header */}
            <header className="mb-8">
                <h1 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-3">
                    <FileText className="w-7 h-7 text-blue-600" />
                    IFTA Compliance Assistant
                </h1>
                <p className="text-[var(--text-muted)] mt-1">Quarterly filing and audit risk detection</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* CONFIGURATION CARD */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-[var(--bg-primary)] p-6 rounded-xl border border-[var(--border-primary)]">
                        <h3 className="text-lg font-bold text-[var(--text-primary)] mb-4">1. Upload Reports</h3>

                        {/* Help Text */}
                        <div className="mb-6 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                            <div className="flex items-start gap-2">
                                <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                                <div className="text-xs text-blue-700 dark:text-blue-300 flex-1">
                                    <p className="font-semibold mb-1">CSV Format Requirements:</p>
                                    <ul className="list-disc pl-4 space-y-0.5 mb-2">
                                        <li>Distance: State, Vehicle ID, Miles</li>
                                        <li>Fuel: Card #, State, Quantity (Diesel only)</li>
                                    </ul>
                                    <div className="flex gap-2 mt-2">
                                        <a
                                            href="/samples/ifta-mileage-sample.csv"
                                            download
                                            className="text-[10px] px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors inline-flex items-center gap-1"
                                        >
                                            <Download className="w-3 h-3" /> Sample Mileage
                                        </a>
                                        <a
                                            href="/samples/ifta-fuel-sample.csv"
                                            download
                                            className="text-[10px] px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors inline-flex items-center gap-1"
                                        >
                                            <Download className="w-3 h-3" /> Sample Fuel
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Mileage  */}
                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">Distance (CSV)</label>
                            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-[var(--border-primary)] border-dashed rounded-lg cursor-pointer bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] transition">
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <UploadCloud className="w-8 h-8 text-[var(--text-muted)] mb-2" />
                                    <p className="text-xs text-[var(--text-muted)] text-center px-4">
                                        {mileageFiles.length > 0 ? `${mileageFiles.length} files selected` : "Drag Mileage CSVs Here"}
                                    </p>
                                </div>
                                <input type="file" className="hidden" multiple accept=".csv" onChange={(e) => handleFileChange(e, 'miles')} />
                            </label>
                            {mileageFiles.map((f, i) => (
                                <div key={i} className="text-xs text-[var(--text-secondary)] flex items-center gap-2 mt-1 bg-[var(--bg-tertiary)] p-1 rounded">
                                    <FileText className="w-3 h-3" /> {f.name}
                                </div>
                            ))}
                        </div>

                        {/* Fuel */}
                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">Fuel (CSV)</label>
                            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-[var(--border-primary)] border-dashed rounded-lg cursor-pointer bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] transition">
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <Droplet className="w-8 h-8 text-[var(--text-muted)] mb-2" />
                                    <p className="text-xs text-[var(--text-muted)] text-center px-4">
                                        {fuelFiles.length > 0 ? `${fuelFiles.length} files selected` : "Drag Fuel CSVs Here"}
                                    </p>
                                </div>
                                <input type="file" className="hidden" multiple accept=".csv" onChange={(e) => handleFileChange(e, 'fuel')} />
                            </label>
                            {fuelFiles.map((f, i) => (
                                <div key={i} className="text-xs text-[var(--text-secondary)] flex items-center gap-2 mt-1 bg-[var(--bg-tertiary)] p-1 rounded">
                                    <FileText className="w-3 h-3" /> {f.name}
                                </div>
                            ))}
                        </div>

                        {/* Quarter Presets */}
                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">Quick Select Quarter:</label>
                            <div className="grid grid-cols-2 gap-2">
                                <button onClick={() => setQuarter(1)} className="px-3 py-2 text-sm font-medium rounded-lg border border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors">
                                    Q1 2026
                                </button>
                                <button onClick={() => setQuarter(2)} className="px-3 py-2 text-sm font-medium rounded-lg border border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors">
                                    Q2 2026
                                </button>
                                <button onClick={() => setQuarter(3)} className="px-3 py-2 text-sm font-medium rounded-lg border border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors">
                                    Q3 2026
                                </button>
                                <button onClick={() => setQuarter(4)} className="px-3 py-2 text-sm font-medium rounded-lg border border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors">
                                    Q4 2026
                                </button>
                            </div>
                        </div>

                        {/* Date Range */}
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div>
                                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">Start Date</label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                                    <input
                                        type="date"
                                        className="w-full pl-10 pr-4 py-2.5 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-[var(--text-primary)]"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">End Date</label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                                    <input
                                        type="date"
                                        className="w-full pl-10 pr-4 py-2.5 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-[var(--text-primary)]"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={runReport}
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Processing...
                                </>
                            ) : 'Generate Compliance Report'}
                        </button>

                        {/* Progress Indicator */}
                        {loading && progress.percent > 0 && (
                            <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                                        {progress.step}
                                    </span>
                                    <span className="text-xs text-blue-600 dark:text-blue-400">
                                        {progress.percent}%
                                    </span>
                                </div>
                                <div className="h-2 bg-blue-100 dark:bg-blue-900 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-blue-600 transition-all duration-300"
                                        style={{ width: `${progress.percent}%` }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* RESULTS AREA */}
                <div className="lg:col-span-2">
                    {!report ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 min-h-[400px]">
                            <Truck className="w-16 h-16 mb-4 opacity-20" />
                            <p>Upload files to view IFTA Breakdown</p>
                        </div>
                    ) : (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {/* SUMMARY METRICS */}
                            <div className="grid grid-cols-3 gap-4">
                                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 text-center">
                                    <div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Total Miles</div>
                                    <div className="text-3xl font-extrabold text-slate-900">{report.summary.total_miles.toLocaleString()}</div>
                                </div>
                                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 text-center">
                                    <div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Total Gallons</div>
                                    <div className="text-3xl font-extrabold text-slate-900">{report.summary.total_gallons.toLocaleString()}</div>
                                </div>
                                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 text-center">
                                    <div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Fleet MPG</div>
                                    <div className={`text-3xl font-extrabold ${report.summary.fleet_mpg > 15 || report.summary.fleet_mpg < 2 ? 'text-red-500' : 'text-green-600'}`}>
                                        {report.summary.fleet_mpg.toFixed(2)}
                                    </div>
                                </div>
                            </div>

                            {/* TABLE */}
                            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                                    <h3 className="font-bold text-slate-800">Jurisdiction Detail</h3>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleDownload}
                                            className="text-xs bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1 rounded font-medium flex items-center gap-1"
                                        >
                                            <Download className="w-3 h-3" /> Download Schedule
                                        </button>
                                        <button className="text-xs bg-slate-200 hover:bg-slate-300 px-3 py-1 rounded font-medium text-slate-700" onClick={() => window.print()}>Print / PDF</button>
                                    </div>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                        <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100">
                                            <tr>
                                                <th className="px-6 py-3">State</th>
                                                {report.summary.known_fleets?.map(fleet => (
                                                    <th key={fleet} className="px-6 py-3 text-blue-600 truncate max-w-[150px]" title={fleet}>
                                                        {fleet.replace(".csv", "")}
                                                    </th>
                                                ))}
                                                <th className="px-6 py-3">Tot Miles</th>
                                                <th className="px-6 py-3">Tax Miles</th>
                                                <th className="px-6 py-3">Gallons</th>
                                                <th className="px-6 py-3">MPG</th>
                                                <th className="px-6 py-3">Audit Risk</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {report.states.map((row) => (
                                                <tr key={row.state} className="border-b border-slate-50 hover:bg-slate-50/50">
                                                    <td className="px-6 py-4 font-bold text-slate-900">{row.state}</td>

                                                    {/* Dynamic Fleet Columns */}
                                                    {report.summary.known_fleets?.map(fleet => (
                                                        <td key={fleet} className="px-6 py-4 text-slate-500">
                                                            {row.fleets?.[fleet] ? row.fleets[fleet].toLocaleString() : '-'}
                                                        </td>
                                                    ))}

                                                    <td className="px-6 py-4 font-bold">{row.total_miles.toLocaleString()}</td>
                                                    <td className="px-6 py-4 text-slate-600">{row.taxable_miles.toLocaleString()}</td>
                                                    <td className="px-6 py-4 text-slate-600">{row.gallons.toLocaleString()}</td>
                                                    <td className="px-6 py-4 font-mono">{row.mpg}</td>
                                                    <td className="px-6 py-4">
                                                        {row.flags.length > 0 ? (
                                                            <div className={`flex items-start gap-1 font-bold ${row.risk === 'HIGH' ? 'text-red-600' : 'text-yellow-600'}`}>
                                                                <AlertTriangle className="w-4 h-4 mt-0.5" />
                                                                <span className="text-xs">{row.flags.join(", ")}</span>
                                                            </div>
                                                        ) : (
                                                            <div className="flex items-center gap-1 text-green-600 font-bold text-xs">
                                                                <CheckCircle className="w-4 h-4" /> OK
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

'use client';

import React, { useState, useEffect } from 'react';
import { Code, X, Copy, Check, Server, Layout, Palette, Monitor } from 'lucide-react';

interface DebugInfo {
    route: string;
    theme: string;
    timestamp: string;
    userAgent: string;
    screenSize: string;
}

export function DevDebugPanel() {
    const [isOpen, setIsOpen] = useState(false);
    const [copied, setCopied] = useState(false);
    const [debugInfo, setDebugInfo] = useState<DebugInfo | null>(null);
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['api']));

    // Toggle with Ctrl+Shift+D
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'D') {
                e.preventDefault();
                setIsOpen(prev => !prev);
            }
            // Also allow Escape to close
            if (e.key === 'Escape' && isOpen) {
                setIsOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen]);

    // Update debug info when panel opens
    useEffect(() => {
        if (isOpen) {
            setDebugInfo({
                route: window.location.pathname,
                theme: document.documentElement.getAttribute('data-theme') || 'light',
                timestamp: new Date().toISOString(),
                userAgent: navigator.userAgent,
                screenSize: `${window.innerWidth}x${window.innerHeight}`
            });
        }
    }, [isOpen]);

    // Load state from localStorage
    useEffect(() => {
        const savedState = localStorage.getItem('devDebugPanelOpen');
        if (savedState === 'true') {
            setIsOpen(true);
        }
    }, []);

    // Save state to localStorage
    useEffect(() => {
        localStorage.setItem('devDebugPanelOpen', isOpen.toString());
    }, [isOpen]);

    const toggleSection = (section: string) => {
        setExpandedSections(prev => {
            const next = new Set(prev);
            if (next.has(section)) {
                next.delete(section);
            } else {
                next.add(section);
            }
            return next;
        });
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed bottom-4 right-4 w-96 max-h-[80vh] bg-slate-900 text-white rounded-lg shadow-2xl border border-slate-700 overflow-hidden z-50 font-sans">
            {/* Header */}
            <div className="bg-slate-800 px-4 py-3 flex items-center justify-between border-b border-slate-700">
                <div className="flex items-center gap-2">
                    <Code className="w-4 h-4 text-blue-400" />
                    <span className="font-semibold text-sm">Debug Panel</span>
                    <span className="text-xs text-slate-400 bg-slate-700 px-2 py-0.5 rounded">
                        {navigator.platform.includes('Mac') ? '⌘⇧D' : 'Ctrl+Shift+D'}
                    </span>
                </div>
                <button
                    onClick={() => setIsOpen(false)}
                    className="text-slate-400 hover:text-white transition-colors"
                    aria-label="Close debug panel"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* Content */}
            <div className="overflow-y-auto max-h-[calc(80vh-60px)]">
                {/* System Info Section */}
                <div className="border-b border-slate-700">
                    <button
                        onClick={() => toggleSection('system')}
                        className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-800 transition-colors"
                    >
                        <div className="flex items-center gap-2">
                            <Monitor className="w-4 h-4 text-green-400" />
                            <span className="font-semibold text-sm">System Info</span>
                        </div>
                        <span className="text-xs text-slate-400">
                            {expandedSections.has('system') ? '▼' : '▶'}
                        </span>
                    </button>
                    {expandedSections.has('system') && debugInfo && (
                        <div className="px-4 pb-3 text-xs font-mono space-y-2">
                            <div><span className="text-slate-400">Route:</span> <span className="text-blue-300">{debugInfo.route}</span></div>
                            <div><span className="text-slate-400">Theme:</span> <span className="text-purple-300">{debugInfo.theme}</span></div>
                            <div><span className="text-slate-400">Screen:</span> <span className="text-green-300">{debugInfo.screenSize}</span></div>
                            <div><span className="text-slate-400">Timestamp:</span> <span className="text-yellow-300">{new Date(debugInfo.timestamp).toLocaleTimeString()}</span></div>
                        </div>
                    )}
                </div>

                {/* Component State Section */}
                <div className="border-b border-slate-700">
                    <button
                        onClick={() => toggleSection('component')}
                        className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-800 transition-colors"
                    >
                        <div className="flex items-center gap-2">
                            <Layout className="w-4 h-4 text-purple-400" />
                            <span className="font-semibold text-sm">Component State</span>
                        </div>
                        <span className="text-xs text-slate-400">
                            {expandedSections.has('component') ? '▼' : '▶'}
                        </span>
                    </button>
                    {expandedSections.has('component') && (
                        <div className="px-4 pb-3 text-xs font-mono space-y-2">
                            <div><span className="text-slate-400">React:</span> <span className="text-blue-300">{(React as any).version || 'N/A'}</span></div>
                            <div><span className="text-slate-400">Next.js:</span> <span className="text-blue-300">16.1.1</span></div>
                            <div><span className="text-slate-400">Mode:</span> <span className="text-green-300">Development</span></div>
                        </div>
                    )}
                </div>

                {/* API State Section */}
                <div className="border-b border-slate-700">
                    <button
                        onClick={() => toggleSection('api')}
                        className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-800 transition-colors"
                    >
                        <div className="flex items-center gap-2">
                            <Server className="w-4 h-4 text-orange-400" />
                            <span className="font-semibold text-sm">API State</span>
                        </div>
                        <span className="text-xs text-slate-400">
                            {expandedSections.has('api') ? '▼' : '▶'}
                        </span>
                    </button>
                    {expandedSections.has('api') && (
                        <div className="px-4 pb-3 text-xs font-mono space-y-2">
                            <div><span className="text-slate-400">Base URL:</span> <span className="text-green-300">http://localhost:8080</span></div>
                            <div><span className="text-slate-400">Status:</span> <span className="text-green-300">Connected</span></div>
                            <div className="text-slate-400 mt-2">Active endpoints tracked on each page</div>
                        </div>
                    )}
                </div>

                {/* Design Tokens Section */}
                <div className="border-b border-slate-700">
                    <button
                        onClick={() => toggleSection('tokens')}
                        className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-800 transition-colors"
                    >
                        <div className="flex items-center gap-2">
                            <Palette className="w-4 h-4 text-pink-400" />
                            <span className="font-semibold text-sm">Design Tokens</span>
                        </div>
                        <span className="text-xs text-slate-400">
                            {expandedSections.has('tokens') ? '▼' : '▶'}
                        </span>
                    </button>
                    {expandedSections.has('tokens') && (
                        <div className="px-4 pb-3 text-xs font-mono space-y-2">
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded" style={{ backgroundColor: 'var(--bg-primary)' }} />
                                <span className="text-slate-400">--bg-primary</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded" style={{ backgroundColor: 'var(--bg-secondary)' }} />
                                <span className="text-slate-400">--bg-secondary</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded border border-slate-600" style={{ backgroundColor: 'var(--text-primary)' }} />
                                <span className="text-slate-400">--text-primary</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded border border-slate-600" style={{ backgroundColor: 'var(--color-primary)' }} />
                                <span className="text-slate-400">--color-primary</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="p-4 bg-slate-800/50">
                    <div className="text-xs font-semibold text-slate-300 mb-2">Quick Actions</div>
                    <div className="space-y-2">
                        <button
                            onClick={() => copyToClipboard(JSON.stringify(debugInfo, null, 2))}
                            className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded text-xs font-medium flex items-center justify-center gap-2 transition-colors"
                        >
                            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            {copied ? 'Copied!' : 'Copy Debug Info'}
                        </button>
                        <button
                            onClick={() => window.location.reload()}
                            className="w-full px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded text-xs font-medium transition-colors"
                        >
                            Reload Page
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

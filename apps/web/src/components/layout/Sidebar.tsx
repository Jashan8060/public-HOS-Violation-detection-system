'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    Settings,
    ShieldCheck,
    FileText,
    ChevronLeft,
    ChevronRight,
    LogOut,
    Building2,
    Truck,
    FileSearch,
    Moon,
    Sun,
    Monitor
} from 'lucide-react';
import { useTheme } from '@/lib/theme';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

interface NavItemProps {
    href: string;
    icon: React.ElementType;
    label: string;
    collapsed: boolean;
}

function NavItem({ href, icon: Icon, label, collapsed }: NavItemProps) {
    const pathname = usePathname();
    const isActive = pathname === href;

    return (
        <Link
            href={href}
            className={`
        flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150
        ${isActive
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }
        ${collapsed ? 'justify-center' : ''}
      `}
            title={collapsed ? label : undefined}
        >
            <Icon className="w-5 h-5 shrink-0" />
            {!collapsed && <span className="font-medium text-sm">{label}</span>}
        </Link>
    );
}

function ThemeToggle({ collapsed }: { collapsed: boolean }) {
    const { theme, setTheme, resolvedTheme } = useTheme();

    const cycleTheme = () => {
        const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
        setTheme(next);
    };

    const getIcon = () => {
        if (theme === 'system') return Monitor;
        return resolvedTheme === 'dark' ? Moon : Sun;
    };

    const Icon = getIcon();
    const label = theme === 'system' ? 'Auto' : theme === 'dark' ? 'Dark' : 'Light';

    return (
        <button
            onClick={cycleTheme}
            className={`
        flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150
        text-slate-400 hover:bg-slate-800 hover:text-white w-full
        ${collapsed ? 'justify-center' : ''}
      `}
            title={`Theme: ${label}`}
        >
            <Icon className="w-5 h-5 shrink-0" />
            {!collapsed && <span className="font-medium text-sm">{label}</span>}
        </button>
    );
}

export function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);
    const { user, logout } = useAuth();

    return (
        <aside
            className={`
                fixed left-0 top-0 bottom-0 z-40
                bg-[var(--glass-surface)] backdrop-blur-xl border-r border-[var(--glass-border)]
                flex flex-col
                transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
                shadow-[4px_0_24px_-4px_rgba(0,0,0,0.1)]
                ${collapsed ? 'w-[var(--sidebar-collapsed-width)]' : 'w-[var(--sidebar-width)]'}
            `}
        >
            {/* Logo Section */}
            <div className="h-16 flex items-center justify-between px-4 border-b border-[var(--glass-border)]">
                {!collapsed && (
                    <Link href="/dashboard" className="flex items-center gap-2 group">
                        <div className="p-1.5 bg-blue-600 rounded-lg shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
                            <ShieldCheck className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex flex-col">
                            <span className="font-bold text-[var(--sidebar-text)] text-lg font-heading tracking-tight">MERIDIAN</span>
                            <span className="text-[10px] uppercase tracking-widest text-[var(--sidebar-text-muted)] font-medium">Command</span>
                        </div>
                    </Link>
                )}
                {collapsed && (
                    <div className="mx-auto p-1.5 bg-blue-600 rounded-lg">
                        <ShieldCheck className="w-6 h-6 text-white" />
                    </div>
                )}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                    title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                    {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                <NavItem href="/dashboard" icon={LayoutDashboard} label="Dashboard" collapsed={collapsed} />

                {/* Tenant Admin Features */}
                {user?.role === 'TENANT_ADMIN' && (
                    <>
                        <NavItem href="/verify" icon={ShieldCheck} label="HOS Verification" collapsed={collapsed} />
                        <NavItem href="/ifta" icon={FileText} label="IFTA Filing" collapsed={collapsed} />
                    </>
                )}

                {/* Super Admin Features */}
                {user?.role === 'SUPER_ADMIN' && (
                    <>
                        <div className="!my-4 border-t border-[var(--border-primary)]" />
                        <div className={`px-2 mb-2 text-xs font-semibold text-[var(--sidebar-text-muted)] uppercase tracking-wider ${collapsed ? 'hidden' : 'block'}`}>
                            Platform
                        </div>
                        <NavItem href="/admin/tenants" icon={Building2} label="Tenants" collapsed={collapsed} />
                        <NavItem href="/admin/users" icon={Users} label="Users" collapsed={collapsed} />
                        <NavItem href="/admin/audit" icon={FileSearch} label="Audit Logs" collapsed={collapsed} />
                    </>
                )}

                <div className="!my-4 border-t border-[var(--border-primary)]" />
                <NavItem href="/settings" icon={Settings} label="Settings" collapsed={collapsed} />
            </nav>

            {/* Footer / Theme Toggle */}
            <div className="px-3 py-4 border-t border-[var(--border-primary)]">
                <div className="flex gap-2">
                    <ThemeToggle collapsed={collapsed} />
                    <button
                        onClick={logout}
                        className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-lg text-slate-400 hover:bg-red-900/20 hover:text-red-500 transition-colors"
                        title="Sign Out"
                    >
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>

                {/* User Info Mini */}
                {!collapsed && user && (
                    <div className="mt-4 px-2 py-2 flex items-center gap-3 rounded-lg bg-slate-800/50 border border-[var(--border-primary)]">
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white shadow-inner">
                            {user.full_name?.charAt(0) || 'U'}
                        </div>
                        <div className="overflow-hidden">
                            <div className="text-sm font-medium text-slate-200 truncate">{user.full_name}</div>
                            <div className="text-xs text-slate-500 truncate">{user.role.replace('_', ' ')}</div>
                        </div>
                    </div>
                )}
            </div>
        </aside>
    );
}

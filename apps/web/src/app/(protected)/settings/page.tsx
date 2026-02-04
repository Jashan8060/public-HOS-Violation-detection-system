'use client';

import { useState, useEffect } from 'react';
import { User, Moon, Sun, Monitor, Shield, Bell, LogOut, Key, Save, Eye, EyeOff, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { useTheme } from '@/lib/theme';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { API_BASE } from '@/lib/api';

interface UserProfile {
    id: string;
    email: string;
    username: string | null;
    full_name: string | null;
    role: string;
    created_at: string;
    avatar_url: string | null;
    timezone: string;
    notification_prefs: {
        critical_violations: boolean;
        daily_reports: boolean;
        weekly_summaries: boolean;
        maintenance_alerts: boolean;
    };
    tenant_id: string | null;
    tenant_name: string | null;
    api_key_masked: string | null;
}

export default function SettingsPage() {
    const { theme, setTheme } = useTheme();
    const { user, token, logout } = useAuth();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    // Edit states
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [editedName, setEditedName] = useState('');
    const [editedTimezone, setEditedTimezone] = useState('');

    // Password change states
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);

    // API Key test state
    const [testingApiKey, setTestingApiKey] = useState(false);
    const [apiKeyTestResult, setApiKeyTestResult] = useState<{ success: boolean; message: string } | null>(null);

    // Username edit states
    const [isEditingUsername, setIsEditingUsername] = useState(false);
    const [usernameInput, setUsernameInput] = useState('');
    const [usernameError, setUsernameError] = useState('');

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (token) {
            fetchProfile();
        }
    }, [token]);

    const fetchProfile = async () => {
        try {
            const res = await fetch(`${API_BASE}/profile`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setProfile(data);
                setEditedName(data.full_name || '');
                setEditedTimezone(data.timezone || 'America/New_York');
            }
        } catch (error) {
            console.error('Failed to fetch profile:', error);
            toast.error('Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    const handleSaveProfile = async () => {
        try {
            const res = await fetch(`${API_BASE}/profile`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    full_name: editedName,
                    timezone: editedTimezone
                })
            });

            if (res.ok) {
                toast.success('Profile updated successfully');
                setIsEditingProfile(false);
                fetchProfile();
            } else {
                toast.error('Failed to update profile');
            }
        } catch (error) {
            toast.error('An error occurred');
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            toast.error('New passwords do not match');
            return;
        }

        if (newPassword.length < 8) {
            toast.error('Password must be at least 8 characters');
            return;
        }

        try {
            const res = await fetch(`${API_BASE}/profile/password`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    current_password: currentPassword,
                    new_password: newPassword
                })
            });

            if (res.ok) {
                toast.success('Password changed successfully!');
                setShowPasswordForm(false);
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
            } else {
                const error = await res.json();
                toast.error(error.detail || 'Failed to change password');
            }
        } catch (error) {
            toast.error('An error occurred');
        }
    };

    const handleNotificationToggle = async (key: string, value: boolean) => {
        if (!profile) return;

        const updatedPrefs = { ...profile.notification_prefs, [key]: value };

        try {
            const res = await fetch(`${API_BASE}/profile/notifications`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updatedPrefs)
            });

            if (res.ok) {
                setProfile({ ...profile, notification_prefs: updatedPrefs });
                toast.success('Notification preferences updated');
            } else {
                toast.error('Failed to update preferences');
            }
        } catch (error) {
            toast.error('An error occurred');
        }
    };

    const handleTestApiKey = async () => {
        setTestingApiKey(true);
        setApiKeyTestResult(null);

        try {
            const res = await fetch(`${API_BASE}/profile/api-key/test`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const result = await res.json();
            setApiKeyTestResult(result);

            if (result.success) {
                toast.success(result.message);
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            setApiKeyTestResult({ success: false, message: 'Connection test failed' });
            toast.error('Connection test failed');
        } finally {
            setTestingApiKey(false);
        }
    };

    const handleSignOut = () => {
        logout();
        router.push('/login');
    };

    const handleSaveUsername = async () => {
        // Validate format
        setUsernameError('');
        const trimmed = usernameInput.trim().toLowerCase();

        if (!/^[a-z0-9_]{3,50}$/.test(trimmed)) {
            setUsernameError("Invalid format. Use 3-50 characters: letters, numbers, underscores only");
            return;
        }

        try {
            const res = await fetch(`${API_BASE}/profile/username`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username: trimmed })
            });

            if (res.ok) {
                toast.success("Username updated successfully!");
                setIsEditingUsername(false);
                setUsernameError('');
                fetchProfile();  // Refresh profile
            } else {
                const error = await res.json();
                setUsernameError(error.detail || "Failed to update username");
                toast.error(error.detail || "Failed to update username");
            }
        } catch (error) {
            setUsernameError("An error occurred");
            toast.error("An error occurred");
        }
    };

    if (!mounted || loading) {
        return (
            <div className="p-8 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!profile) return null;

    const getInitials = () => {
        if (profile.full_name) {
            return profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
        }
        return profile.email.slice(0, 2).toUpperCase();
    };

    const getRoleBadgeColor = (role: string) => {
        switch (role) {
            case 'SUPER_ADMIN': return 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800';
            case 'TENANT_ADMIN': return 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
            default: return 'bg-gray-50 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-800';
        }
    };

    const isAdmin = profile.role === 'SUPER_ADMIN' || profile.role === 'TENANT_ADMIN';

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">Settings</h1>
                <p className="text-[var(--text-secondary)]">Manage your account preferences and application settings.</p>
            </header>

            <div className="space-y-6">
                {/* Account Section */}
                <section className="bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-xl overflow-hidden shadow-sm">
                    <div className="p-6 border-b border-[var(--border-primary)]">
                        <h2 className="text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
                            <User className="w-5 h-5 text-blue-500" />
                            Account
                        </h2>
                    </div>
                    <div className="p-6">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center text-xl font-bold text-blue-600 dark:text-blue-300">
                                {getInitials()}
                            </div>
                            <div className="flex-1">
                                {isEditingProfile ? (
                                    <input
                                        type="text"
                                        value={editedName}
                                        onChange={(e) => setEditedName(e.target.value)}
                                        placeholder="Full Name"
                                        className="font-semibold text-[var(--text-primary)] text-lg bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded px-3 py-1 mb-1 w-full"
                                    />
                                ) : (
                                    <h3 className="font-semibold text-[var(--text-primary)] text-lg">
                                        {profile.full_name || 'No name set'}
                                    </h3>
                                )}
                                <p className="text-[var(--text-secondary)]">{profile.email}</p>
                                <span className={`inline-block mt-2 px-2 py-0.5 text-xs rounded border ${getRoleBadgeColor(profile.role)}`}>
                                    {profile.role.replace('_', ' ')}
                                </span>
                                {profile.tenant_name && (
                                    <p className="text-sm text-[var(--text-muted)] mt-1">
                                        Organization: {profile.tenant_name}
                                    </p>
                                )}
                            </div>
                        </div>

                        {isEditingProfile ? (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Timezone</label>
                                    <select
                                        value={editedTimezone}
                                        onChange={(e) => setEditedTimezone(e.target.value)}
                                        className="w-full bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded px-3 py-2 text-[var(--text-primary)]"
                                    >
                                        <option value="America/New_York">Eastern Time</option>
                                        <option value="America/Chicago">Central Time</option>
                                        <option value="America/Denver">Mountain Time</option>
                                        <option value="America/Los_Angeles">Pacific Time</option>
                                    </select>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleSaveProfile}
                                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center gap-2"
                                    >
                                        <Save className="w-4 h-4" />
                                        Save Changes
                                    </button>
                                    <button
                                        onClick={() => setIsEditingProfile(false)}
                                        className="px-4 py-2 bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] text-[var(--text-primary)] rounded-lg font-medium border border-[var(--border-primary)]"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                onClick={() => setIsEditingProfile(true)}
                                className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                            >
                                Edit Profile
                            </button>
                        )}

                        {/* Username Management Section */}
                        <div className="mt-6 pt-6 border-t border-[var(--border-primary)]">
                            <h4 className="font-medium text-[var(--text-primary)] mb-3">Username (Optional)</h4>

                            {isEditingUsername ? (
                                <div className="space-y-3">
                                    <div>
                                        <input
                                            type="text"
                                            value={usernameInput}
                                            onChange={(e) => setUsernameInput(e.target.value.toLowerCase())}
                                            placeholder="Choose a username"
                                            className="w-full bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded px-3 py-2 text-[var(--text-primary)]"
                                            pattern="[a-z0-9_]+"
                                        />
                                        <p className="text-xs text-[var(--text-muted)] mt-1">
                                            3-50 characters. Letters, numbers, underscores only.
                                        </p>
                                    </div>
                                    {usernameError && (
                                        <p className="text-xs text-red-600 dark:text-red-400">{usernameError}</p>
                                    )}
                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleSaveUsername}
                                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center gap-2"
                                        >
                                            <Save className="w-4 h-4" />
                                            Save Username
                                        </button>
                                        <button
                                            onClick={() => {
                                                setIsEditingUsername(false);
                                                setUsernameError('');
                                                setUsernameInput(profile?.username || '');
                                            }}
                                            className="px-4 py-2 bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] text-[var(--text-primary)] rounded-lg font-medium border border-[var(--border-primary)]"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center gap-3">
                                    <span className="text-[var(--text-primary)] font-mono bg-[var(--bg-secondary)] px-3 py-1.5 rounded border border-[var(--border-primary)]">
                                        {profile.username || "Not set"}
                                    </span>
                                    <button
                                        onClick={() => {
                                            setIsEditingUsername(true);
                                            setUsernameInput(profile.username || '');
                                        }}
                                        className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                                    >
                                        {profile.username ? "Change Username" : "Set Username"}
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="mt-6 pt-6 border-t border-[var(--border-primary)]">
                            {!showPasswordForm ? (
                                <button
                                    onClick={() => setShowPasswordForm(true)}
                                    className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                                >
                                    Change Password
                                </button>
                            ) : (
                                <form onSubmit={handleChangePassword} className="space-y-4">
                                    <h4 className="font-medium text-[var(--text-primary)]">Change Password</h4>

                                    <div className="relative">
                                        <input
                                            type={showCurrentPassword ? "text" : "password"}
                                            value={currentPassword}
                                            onChange={(e) => setCurrentPassword(e.target.value)}
                                            placeholder="Current Password"
                                            className="w-full bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded px-3 py-2 pr-10 text-[var(--text-primary)]"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                                        >
                                            {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>

                                    <div className="relative">
                                        <input
                                            type={showNewPassword ? "text" : "password"}
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            placeholder="New Password (min 8 characters)"
                                            className="w-full bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded px-3 py-2 pr-10 text-[var(--text-primary)]"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowNewPassword(!showNewPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                                        >
                                            {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>

                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Confirm New Password"
                                        className="w-full bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded px-3 py-2 text-[var(--text-primary)]"
                                        required
                                    />

                                    <div className="flex gap-2">
                                        <button
                                            type="submit"
                                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
                                        >
                                            Update Password
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowPasswordForm(false);
                                                setCurrentPassword('');
                                                setNewPassword('');
                                                setConfirmPassword('');
                                            }}
                                            className="px-4 py-2 bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] text-[var(--text-primary)] rounded-lg font-medium border border-[var(--border-primary)]"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>

                        <div className="mt-6 pt-6 border-t border-[var(--border-primary)]">
                            <button
                                onClick={handleSignOut}
                                className="text-red-600 hover:text-red-700 font-medium text-sm flex items-center gap-2"
                            >
                                <LogOut className="w-4 h-4" />
                                Sign Out
                            </button>
                        </div>
                    </div>
                </section>

                {/* API Key Management - Admin Only */}
                {isAdmin && profile.api_key_masked && (
                    <section className="bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-xl overflow-hidden shadow-sm">
                        <div className="p-6 border-b border-[var(--border-primary)]">
                            <h2 className="text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
                                <Key className="w-5 h-5 text-amber-500" />
                                API Key Management
                            </h2>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">API Key</label>
                                <p className="font-mono text-[var(--text-primary)] bg-[var(--bg-secondary)] px-3 py-2 rounded border border-[var(--border-primary)]">
                                    {profile.api_key_masked}
                                </p>
                            </div>

                            <button
                                onClick={handleTestApiKey}
                                disabled={testingApiKey}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium flex items-center gap-2"
                            >
                                {testingApiKey ? (
                                    <>
                                        <RefreshCw className="w-4 h-4 animate-spin" />
                                        Testing...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle className="w-4 h-4" />
                                        Test Connection
                                    </>
                                )}
                            </button>

                            {apiKeyTestResult && (
                                <div className={`p-3 rounded-lg border flex items-start gap-2 ${apiKeyTestResult.success
                                    ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                                    : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                                    }`}>
                                    {apiKeyTestResult.success ? (
                                        <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                                    ) : (
                                        <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                                    )}
                                    <p className={`text-sm ${apiKeyTestResult.success
                                        ? 'text-green-800 dark:text-green-200'
                                        : 'text-red-800 dark:text-red-200'
                                        }`}>
                                        {apiKeyTestResult.message}
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* Appearance Section */}
                <section className="bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-xl overflow-hidden shadow-sm">
                    <div className="p-6 border-b border-[var(--border-primary)]">
                        <h2 className="text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
                            <Monitor className="w-5 h-5 text-purple-500" />
                            Appearance
                        </h2>
                    </div>
                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <button
                                onClick={() => setTheme('light')}
                                className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-3
                                    ${theme === 'light'
                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                        : 'border-[var(--border-primary)] hover:border-slate-300 dark:hover:border-slate-600'
                                    }`}
                            >
                                <Sun className={`w-8 h-8 ${theme === 'light' ? 'text-blue-500' : 'text-slate-400'}`} />
                                <span className={`font-medium ${theme === 'light' ? 'text-blue-600' : 'text-[var(--text-secondary)]'}`}>Light</span>
                            </button>

                            <button
                                onClick={() => setTheme('dark')}
                                className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-3
                                    ${theme === 'dark'
                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                        : 'border-[var(--border-primary)] hover:border-slate-300 dark:hover:border-slate-600'
                                    }`}
                            >
                                <Moon className={`w-8 h-8 ${theme === 'dark' ? 'text-blue-500' : 'text-slate-400'}`} />
                                <span className={`font-medium ${theme === 'dark' ? 'text-blue-600' : 'text-[var(--text-secondary)]'}`}>Dark</span>
                            </button>

                            <button
                                onClick={() => setTheme('system')}
                                className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-3
                                    ${theme === 'system'
                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                        : 'border-[var(--border-primary)] hover:border-slate-300 dark:hover:border-slate-600'
                                    }`}
                            >
                                <Monitor className={`w-8 h-8 ${theme === 'system' ? 'text-blue-500' : 'text-slate-400'}`} />
                                <span className={`font-medium ${theme === 'system' ? 'text-blue-600' : 'text-[var(--text-secondary)]'}`}>System</span>
                            </button>
                        </div>
                    </div>
                </section>

                {/* Notifications */}
                <section className="bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-xl overflow-hidden shadow-sm">
                    <div className="p-6 border-b border-[var(--border-primary)]">
                        <h2 className="text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
                            <Bell className="w-5 h-5 text-amber-500" />
                            Notifications
                        </h2>
                    </div>
                    <div className="p-6 space-y-4">
                        {Object.entries(profile.notification_prefs).map(([key, value]) => (
                            <div key={key} className="flex items-center justify-between">
                                <div>
                                    <h4 className="font-medium text-[var(--text-primary)] capitalize">
                                        {key.replace(/_/g, ' ')}
                                    </h4>
                                    <p className="text-sm text-[var(--text-secondary)]">
                                        {key === 'critical_violations' && 'Receive alerts for HOS violations'}
                                        {key === 'daily_reports' && 'Morning summary of fleet status'}
                                        {key === 'weekly_summaries' && 'Weekly compliance reports'}
                                        {key === 'maintenance_alerts' && 'Vehicle maintenance reminders'}
                                    </p>
                                </div>
                                <button
                                    onClick={() => handleNotificationToggle(key, !value)}
                                    className={`w-11 h-6 rounded-full relative transition-colors ${value ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-700'
                                        }`}
                                >
                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${value ? 'right-1' : 'left-1'
                                        }`} />
                                </button>
                            </div>
                        ))}
                    </div>
                </section>

                {/* System Section */}
                <section className="bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-xl overflow-hidden shadow-sm">
                    <div className="p-6 border-b border-[var(--border-primary)]">
                        <h2 className="text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
                            <Shield className="w-5 h-5 text-green-500" />
                            System
                        </h2>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="flex justify-between py-2 border-b border-[var(--border-primary)]">
                            <span className="text-[var(--text-secondary)]">App Version</span>
                            <span className="font-mono text-[var(--text-primary)]">v2.0.0</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-[var(--border-primary)]">
                            <span className="text-[var(--text-secondary)]">Account Created</span>
                            <span className="font-mono text-[var(--text-primary)]">
                                {new Date(profile.created_at).toLocaleDateString()}
                            </span>
                        </div>
                        <div className="flex justify-between py-2">
                            <span className="text-[var(--text-secondary)]">User ID</span>
                            <span className="font-mono text-xs text-[var(--text-muted)]">{profile.id.slice(0, 8)}...</span>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}

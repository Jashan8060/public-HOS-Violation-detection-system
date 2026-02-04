'use client';
import { useEffect, useState } from 'react';
import { Users, Shield, AlertCircle, Check, X, Key, RefreshCw } from 'lucide-react';

interface User {
    id: string;
    email: string;
    username: string | null;
    full_name: string | null;
    role: string;
    tenant_id: string | null;
    is_active: boolean;
    last_login: string | null;
    created_at: string;
}

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');
    const [roleFilter, setRoleFilter] = useState<string>('all');

    // Edit Modal State
    const [editUser, setEditUser] = useState<User | null>(null);
    const [editForm, setEditForm] = useState({ email: '', full_name: '', role: '' });
    const [saving, setSaving] = useState(false);

    // Password Reset State
    const [resetUserId, setResetUserId] = useState<string | null>(null);
    const [newPassword, setNewPassword] = useState('');

    useEffect(() => {
        loadUsers();
    }, []);

    async function loadUsers() {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch('http://127.0.0.1:8000/api/users', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Failed to fetch users');
            const data = await res.json();
            setUsers(data);
        } catch (e) {
            console.error(e);
            alert('Failed to load users');
        } finally {
            setLoading(false);
        }
    }

    async function handleDeactivate(userId: string) {
        if (!confirm('Are you sure you want to deactivate this user?')) return;

        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`http://127.0.0.1:8000/api/users/${userId}/deactivate`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Failed to deactivate');
            await loadUsers();
        } catch (e) {
            alert('Failed to deactivate user');
        }
    }

    async function handleReactivate(userId: string) {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`http://127.0.0.1:8000/api/users/${userId}/reactivate`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Failed to reactivate');
            await loadUsers();
        } catch (e) {
            alert('Failed to reactivate user');
        }
    }

    async function handleSaveEdit() {
        if (!editUser) return;

        setSaving(true);
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`http://127.0.0.1:8000/api/users/${editUser.id}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(editForm)
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || 'Failed to update');
            }
            setEditUser(null);
            await loadUsers();
        } catch (e: any) {
            alert(e.message);
        } finally {
            setSaving(false);
        }
    }

    async function handleResetPassword() {
        if (!resetUserId || !newPassword) {
            alert('Please enter a new password');
            return;
        }

        if (newPassword.length < 8) {
            alert('Password must be at least 8 characters');
            return;
        }

        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`http://127.0.0.1:8000/api/users/${resetUserId}/reset-password`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ new_password: newPassword })
            });
            if (!res.ok) throw new Error('Failed to reset password');
            alert('Password reset successfully');
            setResetUserId(null);
            setNewPassword('');
        } catch (e) {
            alert('Failed to reset password');
        }
    }

    function generatePassword() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
        let pass = '';
        for (let i = 0; i < 12; i++) {
            pass += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        setNewPassword(pass);
    }

    const filteredUsers = users.filter(u => {
        if (filter === 'active' && !u.is_active) return false;
        if (filter === 'inactive' && u.is_active) return false;
        if (roleFilter !== 'all' && u.role !== roleFilter) return false;
        return true;
    });

    return (
        <div className="p-8 max-w-7xl">
            <header className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-blue-600/10 rounded-lg">
                        <Shield className="w-6 h-6 text-blue-600" />
                    </div>
                    <h1 className="text-3xl font-bold text-[var(--text-primary)] font-heading">User Management</h1>
                </div>
                <p className="text-[var(--text-muted)] ml-1">Manage platform users, roles, and access control</p>
            </header>

            {/* Filters */}
            <div className="flex gap-4 mb-6">
                <div className="flex gap-2">
                    <button
                        onClick={() => setFilter('all')}
                        className={`px-4 py-2 rounded-lg ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-muted)]'}`}
                    >
                        All ({users.length})
                    </button>
                    <button
                        onClick={() => setFilter('active')}
                        className={`px-4 py-2 rounded-lg ${filter === 'active' ? 'bg-green-600 text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-muted)]'}`}
                    >
                        Active ({users.filter(u => u.is_active).length})
                    </button>
                    <button
                        onClick={() => setFilter('inactive')}
                        className={`px-4 py-2 rounded-lg ${filter === 'inactive' ? 'bg-red-600 text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-muted)]'}`}
                    >
                        Inactive ({users.filter(u => !u.is_active).length})
                    </button>
                </div>

                <select
                    value={roleFilter}
                    onChange={e => setRoleFilter(e.target.value)}
                    className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg px-4 py-2 text-[var(--text-primary)]"
                >
                    <option value="all">All Roles</option>
                    <option value="SUPER_ADMIN">Super Admin</option>
                    <option value="TENANT_ADMIN">Tenant Admin</option>
                    <option value="DISPATCHER">Dispatcher</option>
                </select>
            </div>

            {/* Users Table */}
            {loading ? (
                <div className="text-[var(--text-muted)]">Loading...</div>
            ) : (
                <div className="bg-[var(--bg-primary)] rounded-lg border border-[var(--border-primary)] overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-[var(--bg-secondary)] text-[var(--text-muted)] border-b border-[var(--border-primary)]">
                            <tr>
                                <th className="p-4">User</th>
                                <th className="p-4">Role</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Last Login</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-primary)]">
                            {filteredUsers.map(user => (
                                <tr key={user.id} className="hover:bg-[var(--bg-secondary)]">
                                    <td className="p-4">
                                        <div>
                                            <p className="font-medium text-[var(--text-primary)]">{user.full_name || user.email}</p>
                                            <p className="text-sm text-[var(--text-muted)]">{user.email}</p>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${user.role === 'SUPER_ADMIN' ? 'bg-purple-900/30 text-purple-400' :
                                            user.role === 'TENANT_ADMIN' ? 'bg-blue-900/30 text-blue-400' :
                                                'bg-gray-700 text-gray-300'
                                            }`}>
                                            {user.role.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        {user.is_active ? (
                                            <span className="flex items-center gap-1 text-green-500">
                                                <Check className="w-4 h-4" /> Active
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1 text-red-500">
                                                <X className="w-4 h-4" /> Inactive
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-4 text-sm text-[var(--text-muted)]">
                                        {user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never'}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => {
                                                    setEditUser(user);
                                                    setEditForm({ email: user.email, full_name: user.full_name || '', role: user.role });
                                                }}
                                                className="text-blue-400 hover:text-blue-300 text-sm"
                                            >
                                                Edit
                                            </button>
                                            {user.is_active ? (
                                                <button
                                                    onClick={() => handleDeactivate(user.id)}
                                                    className="text-red-400 hover:text-red-300 text-sm"
                                                >
                                                    Deactivate
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => handleReactivate(user.id)}
                                                    className="text-green-400 hover:text-green-300 text-sm"
                                                >
                                                    Reactivate
                                                </button>
                                            )}
                                            <button
                                                onClick={() => setResetUserId(user.id)}
                                                className="text-purple-400 hover:text-purple-300 text-sm flex items-center gap-1"
                                            >
                                                <Key className="w-3 h-3" /> Reset Password
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Edit Modal */}
            {editUser && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-lg p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4 text-[var(--text-primary)]">Edit User</h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-[var(--text-muted)] mb-1">Email</label>
                                <input
                                    type="email"
                                    value={editForm.email}
                                    onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                                    className="w-full bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded px-3 py-2 text-[var(--text-primary)]"
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-[var(--text-muted)] mb-1">Full Name</label>
                                <input
                                    type="text"
                                    value={editForm.full_name}
                                    onChange={e => setEditForm({ ...editForm, full_name: e.target.value })}
                                    className="w-full bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded px-3 py-2 text-[var(--text-primary)]"
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-[var(--text-muted)] mb-1">Role</label>
                                <select
                                    value={editForm.role}
                                    onChange={e => setEditForm({ ...editForm, role: e.target.value })}
                                    className="w-full bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded px-3 py-2 text-[var(--text-primary)]"
                                >
                                    <option value="SUPER_ADMIN">Super Admin</option>
                                    <option value="TENANT_ADMIN">Tenant Admin</option>
                                    <option value="DISPATCHER">Dispatcher</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setEditUser(null)}
                                className="px-4 py-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveEdit}
                                disabled={saving}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-50"
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Password Reset Modal */}
            {resetUserId && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-lg p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4 text-[var(--text-primary)] flex items-center gap-2">
                            <Key className="w-5 h-5 text-purple-500" />
                            Reset Password
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-[var(--text-muted)] mb-1">New Password</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={newPassword}
                                        onChange={e => setNewPassword(e.target.value)}
                                        className="flex-1 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded px-3 py-2 text-[var(--text-primary)] font-mono"
                                        placeholder="Enter new password"
                                    />
                                    <button
                                        onClick={generatePassword}
                                        className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded flex items-center gap-1"
                                        title="Generate secure password"
                                    >
                                        <RefreshCw className="w-4 h-4" />
                                    </button>
                                </div>
                                <p className="text-xs text-[var(--text-muted)] mt-1">Minimum 8 characters</p>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => {
                                    setResetUserId(null);
                                    setNewPassword('');
                                }}
                                className="px-4 py-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleResetPassword}
                                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded"
                            >
                                Reset Password
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

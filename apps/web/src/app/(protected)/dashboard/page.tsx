"use client";

import { useAuth } from "@/context/AuthContext";
import { TenantDashboard } from "@/components/dashboard/TenantDashboard";
import { SuperAdminDashboard } from "@/components/dashboard/SuperAdminDashboard";

export default function DashboardPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="p-8 text-gray-500">Loading dashboard...</div>;
  }

  if (!user) return null; // Should be handled by layout redirect

  if (user.role === 'SUPER_ADMIN') {
    return <SuperAdminDashboard />;
  }

  // Default to Tenant Dashboard for Tenant Admin, Dispatcher, Driver
  return <TenantDashboard />;
}

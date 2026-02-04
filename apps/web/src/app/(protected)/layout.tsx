"use client";
import { Sidebar } from "@/components/layout/Sidebar";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ProtectedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
        }
    }, [user, loading, router]);

    if (loading) return <div className="min-h-screen bg-[var(--bg-secondary)] flex items-center justify-center text-gray-500">Loading...</div>;
    if (!user) return null; // Will redirect

    return (
        <div className="flex min-h-screen">
            {/* Persistent Sidebar */}
            <Sidebar />

            {/* Main Content Area */}
            <main id="main-content" className="flex-1 ml-60 transition-all duration-200 bg-[var(--bg-secondary)]">
                <div className="min-h-screen">
                    {children}
                </div>
            </main>
        </div>
    );
}

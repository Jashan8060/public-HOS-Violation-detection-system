import Link from "next/link";
import { ShieldCheck, Truck, BarChart3, CheckCircle } from "lucide-react";

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] selection:bg-[var(--color-info)]/30">
            {/* Hero Section */}
            <header className="fixed top-0 w-full z-50 bg-[var(--bg-primary)]/80 backdrop-blur-md border-b border-[var(--border-primary)]">
                <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-blue-600/20 rounded-lg">
                            <ShieldCheck className="w-6 h-6 text-blue-500" />
                        </div>
                        <span className="text-xl font-bold tracking-tight font-heading">MERIDIAN</span>
                    </div>
                    <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[var(--text-muted)]">
                        <Link href="#features" className="hover:text-[var(--text-primary)] transition-colors">Features</Link>
                        <Link href="#pricing" className="hover:text-[var(--text-primary)] transition-colors">Pricing</Link>
                        <Link href="#about" className="hover:text-[var(--text-primary)] transition-colors">About</Link>
                    </nav>
                    <div className="flex items-center gap-4">
                        <Link href="/login" className="text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
                            Log in
                        </Link>
                        <Link
                            href="/register"
                            className="text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-full transition-all shadow-lg shadow-blue-900/20"
                        >
                            Start Free Trial
                        </Link>
                    </div>
                </div>
            </header>

            <main className="pt-32 pb-20">
                <div className="container mx-auto px-6 text-center">
                    <div className="inline-block mb-6 px-4 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-sm font-medium animate-fade-in">
                        New: MERIDIAN HOS 2.0 is live 🚀
                    </div>
                    <h1 className="text-5xl md:text-7xl font-bold mb-8 tracking-tight font-heading text-[var(--text-primary)]">
                        Precision Compliance <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">For North American Fleets.</span>
                    </h1>
                    <p className="text-xl text-[var(--text-muted)] max-w-2xl mx-auto mb-10 leading-relaxed">
                        Automate safety monitoring, HOS verification, and IFTA reporting with the industry's most reliable platform.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link
                            href="/register"
                            className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium text-lg transition-all w-full sm:w-auto shadow-xl shadow-blue-900/20 hover:scale-105"
                        >
                            Get Started for Free
                        </Link>
                        <Link
                            href="#demo"
                            className="px-8 py-3.5 bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-primary)] rounded-lg font-medium text-lg transition-all w-full sm:w-auto"
                        >
                            Book a Demo
                        </Link>
                    </div>

                    {/* Placeholder UI Preview */}
                    <div className="mt-20 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-2 max-w-5xl mx-auto shadow-2xl shadow-blue-900/10">
                        <div className="rounded-lg bg-[var(--bg-primary)] aspect-[16/9] flex items-center justify-center text-[var(--text-muted)]">
                            [Dashboard Preview Image]
                        </div>
                    </div>
                </div>

                {/* Features Grid */}
                <section id="features" className="py-32 container mx-auto px-6">
                    <div className="grid md:grid-cols-3 gap-12">
                        <div className="p-8 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-primary)] hover:border-blue-500/50 transition-colors group">
                            <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center mb-6 group-hover:bg-blue-500/20 transition-colors">
                                <Truck className="w-6 h-6 text-blue-400" />
                            </div>
                            <h3 className="text-xl font-semibold mb-3 font-heading">Real-time Tracking</h3>
                            <p className="text-[var(--text-muted)]">Monitor your entire fleet's location and HOS status in real-time with zero latency.</p>
                        </div>
                        <div className="p-8 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-primary)] hover:border-purple-500/50 transition-colors group">
                            <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center mb-6 group-hover:bg-purple-500/20 transition-colors">
                                <CheckCircle className="w-6 h-6 text-purple-400" />
                            </div>
                            <h3 className="text-xl font-semibold mb-3 font-heading">Automated Compliance</h3>
                            <p className="text-[var(--text-muted)]">Instant violation detection for 11h, 14h, and 70h rules with proactive alerts.</p>
                        </div>
                        <div className="p-8 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-primary)] hover:border-green-500/50 transition-colors group">
                            <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center mb-6 group-hover:bg-green-500/20 transition-colors">
                                <BarChart3 className="w-6 h-6 text-green-400" />
                            </div>
                            <h3 className="text-xl font-semibold mb-3 font-heading">IFTA Reporting</h3>
                            <p className="text-[var(--text-muted)]">One-click IFTA report generation grouped by jurisdiction and fuel type.</p>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="border-t border-[var(--border-primary)] py-12 bg-[var(--bg-secondary)]">
                <div className="container mx-auto px-6 flex justify-between items-center text-sm text-[var(--text-muted)]">
                    <p>© 2026 Meridian Safety. All rights reserved.</p>
                    <div className="flex gap-6">
                        <Link href="#" className="hover:text-[var(--text-primary)]">Privacy</Link>
                        <Link href="#" className="hover:text-[var(--text-primary)]">Terms</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}

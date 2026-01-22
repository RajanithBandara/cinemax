"use client";

import { LayoutDashboard, Users, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const sidebarItems = [
    {
        label: "Home",
        href: "/admindashboard",
        icon: LayoutDashboard
    },
    {
        label: "View Users",
        href: "/admindashboard/viewusers",
        icon: Users
    }
];

export default function AdminLayout({
                                        children,
                                    }: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = () => {
        localStorage.removeItem("auth-token");
        localStorage.removeItem("role");
        localStorage.removeItem("user");

        document.cookie = "auth-token=; path=/; max-age=0; SameSite=Strict";

        router.push("/signin");
        router.refresh();
    };

    return (
        <div className="flex h-screen bg-white text-gray-900">
            {/* ================= SIDEBAR ================= */}
            <aside className="w-64 bg-white border-r border-gray-300 flex flex-col">
                {/* Logo */}
                <div className="p-6 border-b border-gray-300">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 border border-gray-900 flex items-center justify-center">
                            <span className="font-bold text-lg">C</span>
                        </div>
                        <span className="text-xl font-semibold">Cinemax</span>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-1">
                    {sidebarItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 transition-all border-l-4 ${
                                    isActive
                                        ? "border-gray-900 bg-gray-100 font-semibold"
                                        : "border-transparent hover:bg-gray-100"
                                }`}
                            >
                                <Icon className="w-5 h-5" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Logout */}
                <div className="p-4 border-t border-gray-300">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-100 transition-colors"
                    >
                        <LogOut className="w-5 h-5" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* ================= MAIN ================= */}
            <main className="flex-1 flex flex-col overflow-hidden">
                {/* Header */}
                <header className="border-b border-gray-300 px-8 py-4">
                    <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
                </header>

                {/* Content */}
                <div className="flex-1 overflow-auto p-8 bg-white">
                    {children}
                </div>
            </main>
        </div>
    );
}

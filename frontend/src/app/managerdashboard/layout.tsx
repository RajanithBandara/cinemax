"use client";
import { LayoutDashboard, Armchair, Film, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const sidebarItems = [
    { 
        label: "Home", 
        href: "/managerdashboard", 
        icon: LayoutDashboard 
    },
    { 
        label: "Add CinemaHall", 
        href: "/managerdashboard/addCinemahall", 
        icon: Armchair
    },
    { 
        label: "Add Cinemas", 
        href: "/managerdashboard/AddCinema", 
        icon: Film 
    },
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
        <div className="flex h-screen bg-gray-50">
            {/* ================= SIDEBAR ================= */}
            <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
                {/* Logo */}
                <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-xl">C</span>
                        </div>
                        <span className="text-xl font-bold text-gray-900">Cinemax</span>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2">
                    {sidebarItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                                    isActive
                                        ? "bg-blue-50 text-blue-600"
                                        : "text-gray-700 hover:bg-gray-100"
                                }`}
                            >
                                <Icon className="w-5 h-5" />
                                <span className="font-medium">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Logout */}
                <div className="p-4 border-t border-gray-200">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
                    >
                        <LogOut className="w-5 h-5" />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </aside>

            {/* ================= MAIN ================= */}
            <main className="flex-1 flex flex-col overflow-hidden">
                {/* Top Bar */}
                <header className="bg-white border-b border-gray-200 px-8 py-4">
                    <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                </header>

                {/* Content */}
                <div className="flex-1 overflow-auto p-8 bg-gray-50">
                    {children}
                </div>
            </main>
        </div>
    );
}
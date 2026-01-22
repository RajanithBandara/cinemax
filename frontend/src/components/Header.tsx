"use client";

import React, { useEffect, useState } from "react";
import { Film, User } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const navItems = [
    { label: "Home", href: "/" },
    { label: "Movies", href: "/movies" },
    { label: "Cinema", href: "/cinemahall" },
];

function isActivePath(pathname: string, href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Header() {
    const pathname = usePathname();
    const router = useRouter();
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("auth-token") || localStorage.getItem("token");
        setIsLoggedIn(!!token);
    }, []);

    return (
        <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
            <div className="mx-auto max-w-7xl px-6">
                <div className="flex h-16 items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900">
                            <Film className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-xl font-black text-slate-900">CinemaX</span>
                    </Link>

                    {/* Navigation */}
                    <nav className="hidden md:flex items-center gap-6 relative">
                        {navItems.map((item) => {
                            const active = isActivePath(pathname, item.href);

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="relative px-3 py-2 text-sm font-bold text-slate-700 hover:text-slate-900"
                                >
                                    {item.label}

                                    {/* 🔥 Animated moving line */}
                                    {active && (
                                        <motion.span
                                            layoutId="nav-underline"
                                            className="absolute left-0 right-0 -bottom-1 h-[2px] bg-slate-900 rounded-full"
                                            transition={{
                                                type: "spring",
                                                stiffness: 500,
                                                damping: 35,
                                            }}
                                        />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right actions */}
                    <div className="flex items-center gap-3">
                        {!isLoggedIn ? (
                            <Link href="/signin">
                                <Button className="bg-slate-900 text-white hover:bg-slate-800 rounded-xl px-6 font-bold">
                                    Sign In
                                </Button>
                            </Link>
                        ) : (
                            <button
                                onClick={() => router.push("/profile/me")}
                                className="h-10 w-10 rounded-xl bg-slate-900 text-white hover:bg-slate-800 flex items-center justify-center"
                            >
                                <User className="h-5 w-5" />
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}

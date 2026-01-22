
"use client";
import { User, Settings, Heart, Lock, LogOut, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";

const sidebarItems = [
  {
    label: "General",
    href: "/profile/[id]/General",
    icon: User,
    description: "Personal information"
  },
  {
    label: "Preferences",
    href: "/profile/[id]/Preferences",
    icon: Heart,
    description: "Movie preferences"
  },
  {
    label: "Security",
    href: "/profile/[id]/Security",
    icon: Lock,
    description: "Password & security"
  },
  {
    label: "My Bookings",
    href: "/profile/[id]/Mybookings",
    icon: Settings,
    description: "View your bookings"
  }
];

export default function ProfileLayout({
                                        children,
                                      }: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const params = useParams();
  const userId = params.id as string;

  const [userInfo, setUserInfo] = useState({
    firstName: "User",
    lastName: "",
    email: "user@example.com",
    initial: "U"
  });

  useEffect(() => {
    // Load user info from localStorage
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setUserInfo({
          firstName: user.firstName || "User",
          lastName: user.lastName || "",
          email: user.email || "user@example.com",
          initial: (user.firstName?.[0] || "U").toUpperCase()
        });
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("auth-token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");

    // Clear the cookie used by the proxy
    document.cookie = "auth-token=; path=/; max-age=0; SameSite=Strict";

    router.push("/signin");
    router.refresh();
  };

  return (
      <div className="flex h-screen bg-[#FBFBFB]">
        {/* ================= SIDEBAR ================= */}
        <aside className="w-72 bg-white border-r border-gray-200 flex flex-col shadow-sm animate-in slide-in-from-left duration-500">
          {/* Logo */}

          {/* Profile Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col items-center text-center animate-in fade-in zoom-in duration-500 delay-150">
              <div className="relative w-20 h-20 rounded-full bg-[#4C763B] flex items-center justify-center text-white font-bold text-3xl shadow-lg mb-3 transition-transform duration-300 hover:scale-105">
                {userInfo.initial}
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#FACE68] rounded-full border-4 border-white"></div>
              </div>
              <h2 className="text-lg font-bold text-[#000000]">
                {userInfo.firstName} {userInfo.lastName}
              </h2>
              <p className="text-sm text-gray-600 mt-1">{userInfo.email}</p>

            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 mb-3">
              Profile Manage
            </div>
            {sidebarItems.map((item, index) => {
              const Icon = item.icon;
              const itemHref = item.href.replace('[id]', userId);
              const isActive = pathname === itemHref;
              return (
                  <Link
                      key={item.href}
                      href={itemHref}
                      className={`group flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 animate-in fade-in slide-in-from-left ${
                          isActive
                              ? "bg-[#4C763B] text-white shadow-md"
                              : "text-[#000000] hover:bg-gray-100 hover:text-[#4C763B] hover:translate-x-1"
                      }`}
                      style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className={`p-1.5 rounded-lg transition-all duration-300 ${
                        isActive
                            ? "bg-white/20"
                            : "bg-gray-100 group-hover:bg-[#4C763B]/10"
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <span className="font-semibold block">{item.label}</span>
                      <span className={`text-xs ${isActive ? 'text-white/80' : 'text-gray-500'}`}>
                                        {item.description}
                                    </span>
                    </div>
                    {isActive && (
                        <div className="w-2 h-2 bg-[#FACE68] rounded-full"></div>
                    )}
                  </Link>
              );
            })}
          </nav>

          {/* Back to Movies */}
          <div className="p-4 border-t border-gray-200">
            <Link
                href="/movies"
                className="group w-full flex items-center gap-3 px-4 py-3.5 text-[#000000] hover:bg-gray-100 hover:text-[#4C763B] rounded-xl transition-all duration-300 hover:-translate-x-1 mb-2"
            >
              <div className="p-1.5 rounded-lg bg-gray-100 group-hover:bg-[#4C763B]/10 transition-all duration-300">
                <ArrowLeft className="w-5 h-5" />
              </div>
              <span className="font-semibold">Back to Movies</span>
            </Link>

            <button
                onClick={handleLogout}
                className="group w-full flex items-center gap-3 px-4 py-3.5 text-[#000000] hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-300 hover:translate-x-1"
            >
              <div className="p-1.5 rounded-lg bg-gray-100 group-hover:bg-red-100 transition-all duration-300">
                <LogOut className="w-5 h-5" />
              </div>
              <span className="font-semibold">Logout</span>
            </button>
          </div>
        </aside>

        {/* ================= MAIN ================= */}
        <main className="flex-1 flex flex-col overflow-hidden">

          {/* Content */}
          <div className="flex-1 overflow-auto p-8 animate-in fade-in slide-in-from-bottom duration-700 delay-150">
            <div className="max-w-7xl mx-auto">
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 transition-all duration-300 hover:shadow-md">
                {children}
              </div>
            </div>
          </div>
        </main>
      </div>
  );
}
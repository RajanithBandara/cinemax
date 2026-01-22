"use client";
import { Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 shadow-lg shadow-slate-200">
                <Film className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-black tracking-tight text-slate-900">
                CinemaX
              </span>
            </div>

            {/* Nav links */}
            <nav className="hidden md:flex items-center gap-8 text-sm font-bold tracking-wide">
              <button className="text-slate-600 hover:text-slate-900 transition-colors">
                Home
              </button>
              <Link 
                href="/movies" 
                className="text-slate-600 hover:text-slate-900 transition-colors">
                Movies
              </Link>
              <button className="text-slate-600 hover:text-slate-900 transition-colors">
                Cinema
              </button>
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-3">
              <Link href="/signin">
                <Button className="bg-slate-900 text-white hover:bg-slate-800 rounded-xl px-6 font-bold shadow-lg shadow-slate-200 transition-all active:scale-95">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main>
        <section className="relative min-h-screen lg:h-screen flex items-center py-20 lg:py-0 lg:pb-15 overflow-hidden">
          
          {/* Background glow elements to match the soft theme */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-24 left-10 h-96 w-96 rounded-full bg-slate-200/50 blur-3xl" />
            <div className="absolute -bottom-24 right-10 h-96 w-96 rounded-full bg-yellow-100/40 blur-3xl" />
          </div>

          <div className="mx-auto max-w-7xl px-6 w-full relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              
              {/* Left: Text */}
              <div className="max-w-xl text-center lg:text-left mx-auto lg:mx-0">
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-tight tracking-tighter text-slate-900">
                  Experience the <span className="text-slate-500">Magic</span> of Cinema
                </h1>

                <p className="mt-8 text-lg text-slate-600 leading-relaxed font-medium">
                  CinemaX brings the big screen closer to you.
                  Discover the latest blockbusters, choose your favorite hall, and
                  book tickets effortlessly through our modern platform.
                </p>

                <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Link 
                    href="/movies"  
                    className="rounded-2xl bg-slate-900 px-10 py-5 text-sm font-black uppercase tracking-widest text-white hover:bg-slate-800 transition-all shadow-2xl shadow-slate-300 hover:scale-105 active:scale-95">
                    Book Movie
                  </Link>
                </div>
              </div>

              {/* Right: Poster / Hero Image */}
              <div className="flex justify-center lg:justify-end items-center mt-8 lg:mt-0">
                <div className="relative w-full max-w-sm lg:max-w-md aspect-[4/5] rounded-[40px] overflow-hidden border-8 border-white shadow-2xl shadow-slate-300 rotate-2 hover:rotate-0 transition-transform duration-500">
                  <div className="absolute inset-0">
                    <img
                      src="https://images.unsplash.com/photo-1560275619-4662e36fa65c?q=80&w=2000&auto=format&fit=crop"
                      alt="Cinematic Shark"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-6 py-10">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
              {/* Brand */}
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900">
                    <Film className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-xl font-black tracking-tight text-slate-900">
                    CinemaX
                  </span>
                </div>
                <p className="text-sm text-slate-500 leading-relaxed font-medium">
                  Premium movie booking experience with a clean, modern
                  cinema-brand feel.
                </p>
              </div>

              {/* Quick Links */}
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">
                  Quick Links
                </h3>
                <ul className="mt-3 space-y-2 text-sm font-bold">
                  {["Movies", "Cinemas", "Offers", "Gift Cards"].map((t) => (
                    <li key={t}>
                      <button className="text-slate-600 hover:text-slate-900 transition-colors">
                        {t}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Support */}
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">
                  Support
                </h3>
                <ul className="mt-3 space-y-2 text-sm font-bold">
                  {["FAQ", "Contact Us", "Terms & Conditions", "Privacy Policy"].map(
                    (t) => (
                      <li key={t}>
                        <button className="text-slate-600 hover:text-slate-900 transition-colors">
                          {t}
                        </button>
                      </li>
                    )
                  )}
                </ul>
              </div>

              {/* Contact + Social */}
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">
                  Contact Details
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-slate-600 font-bold">
                  <li>123 Cinema Plaza, Film District</li>
                  <li>+94 11 234 5678</li>
                  <li>support@cinemax.com</li>
                </ul>

                <div className="mt-8 flex items-center gap-4">
                  <button
                    aria-label="Facebook"
                    className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                  >
                    <Facebook className="h-4 w-4" />
                  </button>

                  <button
                    aria-label="Instagram"
                    className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                  >
                    <Instagram className="h-4 w-4" />
                  </button>

                  <button
                    aria-label="Twitter"
                    className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                  >
                    <Twitter className="h-4 w-4" />
                  </button>

                  <button
                    aria-label="YouTube"
                    className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                  >
                    <Youtube className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-8 border-t border-slate-100 flex flex-col md:flex-row items-center justify-center gap-3">
              <p className="text-xs font-bold text-slate-400 text-center uppercase tracking-widest">
                © {new Date().getFullYear()} CinemaX. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
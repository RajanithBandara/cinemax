"use client";
import { Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";


export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#000000] text-[#FBFBFB]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 bg-[#000000]/90 backdrop-blur border-b border-white/10">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2">
  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#4C763B]/15 ring-1 ring-[#4C763B]/30">
    <Film className="h-5 w-5 text-[#4C763B]" />
  </div>
  <span className="text-xl font-extrabold tracking-tight text-[#4C763B]">
    CinemaX
  </span>
</div>


            {/* Nav links */}
            <nav className="hidden md:flex items-center gap-8 text-sm">
              <button className="text-[#FBFBFB]/80 hover:text-[#FACE68] transition">
                Home
              </button>
              <button className="text-[#FBFBFB]/80 hover:text-[#FACE68] transition">
                Movies
              </button>
              <button className="text-[#FBFBFB]/80 hover:text-[#FACE68] transition">
                Cinema
              </button>
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-3">
              <Button className="bg-[#4C763B] text-[#FBFBFB] hover:bg-[#4C763B]/90">
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main>
        <section className="relative">
          {/* Background glow (NOT an overlay on the image) */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-24 left-10 h-72 w-72 rounded-full bg-[#4C763B]/20 blur-3xl" />
            <div className="absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-[#FACE68]/15 blur-3xl" />
          </div>

          <div className="mx-auto max-w-7xl px-6 py-10 md:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              {/* Left: Text */}
              <div className="max-w-xl">

                <h1 className="mt-3 text-3xl md:text-4xl lg:text-5xl font-bold leading-snug tracking-tight">
                    Book your tickets now and enjoy the ultimate cinema experience
                </h1>


                <p className="mt-5 text-sm md:text-base text-[#FBFBFB]/80 leading-relaxed">
                  CinemaX brings the magic of the big screen closer to you. Discover the latest movies, choose your favourite cinema, and book tickets effortlessly through a sleek and user-friendly platform.
                </p>

            

                <div className="mt-7 flex flex-col sm:flex-row gap-3">
                  <button className="rounded-md bg-[#4C763B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#4C763B]/90 transition">
                     Book Movie
                  </button>


                </div>

              </div>

              {/* Right: Poster / Hero Image */}
              <div className="flex justify-end items-center">
                <div className="relative w-full aspect-[16/10] rounded-3xl overflow-hidden border border-white/10 shadow-[0_20px_80px_rgba(0,0,0,0.6)]">
                 <div className="absolute inset-0">
                     <img
                        src="https://www.templateupdates.com/sites/default/files/2025-02/Movie%20Poster%20Templates.png"
                         alt="Cinema background"
                        className="h-full w-full object-cover"
                        />
                </div>

            </div>

                
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/10 bg-[#000000]">
          <div className="mx-auto max-w-7xl px-6 py-14">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
              {/* Brand */}
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#4C763B]/15 ring-1 ring-[#4C763B]/30">
    <Film className="h-5 w-5 text-[#4C763B]" />
  </div>
  <span className="text-xl font-extrabold tracking-tight text-[#4C763B]">
    CinemaX
  </span>
                </div>
                <p className="mt-4 text-sm text-[#FBFBFB]/70 leading-relaxed">
                  Premium movie booking experience with a clean, modern cinema-brand feel.
                </p>
              </div>

              {/* Quick Links */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#FACE68]">
                  Quick Links
                </h3>
                <ul className="mt-4 space-y-2 text-sm">
                  {["Movies", "Cinemas", "Offers", "Gift Cards"].map((t) => (
                    <li key={t}>
                      <button className="text-[#FBFBFB]/75 hover:text-[#4C763B] transition">
                        {t}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Support */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#FACE68]">
                  Support
                </h3>
                <ul className="mt-4 space-y-2 text-sm">
                  {["FAQ", "Contact Us", "Terms & Conditions", "Privacy Policy"].map((t) => (
                    <li key={t}>
                      <button className="text-[#FBFBFB]/75 hover:text-[#4C763B] transition">
                        {t}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contact + Social */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#FACE68]">
                  Contact Details
                </h3>
                <ul className="mt-4 space-y-3 text-sm text-[#FBFBFB]/75">
                  <li>123 Cinema Plaza, Film District</li>
                  <li>+94 11 234 5678</li>
                  <li>support@cinemax.com</li>
                </ul>

                <h4 className="mt-6 text-sm font-bold uppercase tracking-wider text-[#FACE68]">
                  Social Media
                </h4>
                <div className="mt-3 flex items-center gap-3">
  <button
    aria-label="Facebook"
    className="h-10 w-10 rounded-full border border-white/20 flex items-center justify-center text-white hover:text-[#4C763B] hover:border-[#4C763B]/40 transition"
  >
    <Facebook className="h-4 w-4" />
  </button>

  <button
    aria-label="Instagram"
    className="h-10 w-10 rounded-full border border-white/20 flex items-center justify-center text-white hover:text-[#4C763B] hover:border-[#4C763B]/40 transition"
  >
    <Instagram className="h-4 w-4" />
  </button>

  <button
    aria-label="Twitter"
    className="h-10 w-10 rounded-full border border-white/20 flex items-center justify-center text-white hover:text-[#4C763B] hover:border-[#4C763B]/40 transition"
  >
    <Twitter className="h-4 w-4" />
  </button>

  <button
    aria-label="YouTube"
    className="h-10 w-10 rounded-full border border-white/20 flex items-center justify-center text-white hover:text-[#FACE68] hover:border-[#FACE68]/40 transition"
  >
    <Youtube className="h-4 w-4" />
  </button>
</div>

              </div>
            </div>

            <div className="mt-12 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-3">
              <p className="text-xs text-[#FBFBFB]/50">
                © {new Date().getFullYear()} CinemaX. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

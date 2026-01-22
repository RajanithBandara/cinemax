"use client";
import { Film } from "lucide-react";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";
import Link from "next/link";
import Header from "@/components/Header";
import ChatWidget from "@/components/chatbot/ChatWidget";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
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
          <ChatWidget/>
        {/* Footer */}
      </main>
    </div>
  );
}
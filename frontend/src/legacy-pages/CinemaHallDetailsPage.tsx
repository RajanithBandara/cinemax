"use client";

import Link from "next/link";
import { Film } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type Hall = {
  id: string;
  name: string;
  screenType: string;
  soundSystem: string;
  seats: number;
  image: string; // external image link (same style as landing page)
};

const halls: Hall[] = [
  {
    id: "gold",
    name: "CinemaX Gold",
    screenType: "STANDARD",
    soundSystem: "DOLBY ATMOS",
    seats: 120,
    image:
      "https://images.unsplash.com/photo-1628518684174-22b79deed382?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NDZ8fHN0YW5kYXJkJTIwY2luZW1hJTIwaGFsbHxlbnwwfHwwfHx8MA%3D%3D",
  },
  {
    id: "atmos",
    name: "CinemaX Atmos",
    screenType: "DOLBY",
    soundSystem: "DOLBY ATMOS",
    seats: 350,
    image:
      "https://media.istockphoto.com/id/186832587/photo/cinema.jpg?s=612x612&w=0&k=20&c=Jr_4qPHRXgJJrkUtD-CeKJ43zTRAuOV5K3XUKiZFLyU=",
  },
  {
    id: "3d",
    name: "CinemaX 3D Max",
    screenType: "3D",
    soundSystem: "STANDARD",
    seats: 250,
    image:
      "https://images.unsplash.com/photo-1626107096629-834f944251af?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8ODd8fHN0YW5kYXJkJTIwY2luZW1hJTIwaGFsbHxlbnwwfHwwfHx8MA%3D%3D",
  },
  {
    id: "prime",
    name: "CinemaX Prime",
    screenType: "STANDARD",
    soundSystem: "STANDARD",
    seats: 120,
    image:
      "https://images.unsplash.com/photo-1635574984058-2bc2a8a36223?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OTd8fHN0YW5kYXJkJTIwY2luZW1hJTIwaGFsbHxlbnwwfHwwfHx8MA%3D%3D",
  },
];

export default function CinemaHallDetailsPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Page Content */}
      <main className="mx-auto max-w-6xl px-6 py-10">
        {/* Heading */}
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-slate-900">Cinemas</h1>
          <p className="mt-2 text-slate-600">
            Discover our range of cinema halls designed to deliver immersive
            visuals, powerful sound, and exceptional comfort.
          </p>
        </div>

        {/* Cards */}
        <div className="grid gap-6 sm:grid-cols-2">
          {halls.map((hall) => (
            <Card
              key={hall.id}
              className="relative h-[360px] overflow-hidden rounded-2xl border border-slate-200"
            >
              {/* External image link (same as landing page approach) */}
              <img
                src={hall.image}
                alt={hall.name}
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
              />

              {/* Dark overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10" />

              {/* Content on image */}
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <h2 className="text-2xl font-bold text-white">{hall.name}</h2>

                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge className="bg-slate-900 text-white border-0">
                    Screen: {hall.screenType}
                  </Badge>

                  <Badge className="bg-slate-900 text-white border-0">
                    Sound: {hall.soundSystem}
                  </Badge>

                  <Badge className="bg-slate-900 text-white border-0">
                    Seats: {hall.seats}
                  </Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}

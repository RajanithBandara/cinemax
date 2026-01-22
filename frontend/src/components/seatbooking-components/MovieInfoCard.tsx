'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Film, Clock, MapPin } from 'lucide-react';

type MovieInfoCardProps = {
    title: string;
    language: string;
    duration: number;
    genre: string[];
    hallName: string;
    screenType: string;
    audioSystem: string;
    hallNumber: number;
};

export default function MovieInfoCard({
    title,
    language,
    duration,
    genre,
    hallName,
    screenType,
    audioSystem,
    hallNumber
}: MovieInfoCardProps) {
    return (
        <Card className="border border-slate-200 shadow-xl bg-white">
            <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold text-slate-900 mb-3">{title}</h1>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 mb-4 font-medium">
                            <div className="flex items-center gap-2">
                                <Film className="w-4 h-4 text-slate-400" />
                                <span>{language}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-slate-400" />
                                <span>{duration} min</span>
                            </div>
                            <div className="flex gap-2">
                                {genre.map(g => (
                                    <Badge key={g} variant="outline" className="text-xs border-slate-200 text-slate-600 font-bold bg-slate-50">
                                        {g}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Badge className="bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 font-bold">
                                {screenType}
                            </Badge>
                            <Badge className="bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 font-bold">
                                {audioSystem}
                            </Badge>
                            <Badge className="bg-yellow-50 text-yellow-700 hover:bg-yellow-100 border border-yellow-200 flex items-center gap-1 font-bold">
                                <MapPin className="w-3 h-3" />
                                {hallName} • Hall #{hallNumber}
                            </Badge>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
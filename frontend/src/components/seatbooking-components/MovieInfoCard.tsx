'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
        <Card className="border border-gray-800 shadow-xl bg-gray-900">
            <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold text-white mb-3">{title}</h1>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 mb-4">
                            <div className="flex items-center gap-2">
                                <Film className="w-4 h-4 text-yellow-500" />
                                <span>{language}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-yellow-500" />
                                <span>{duration} min</span>
                            </div>
                            <div className="flex gap-2">
                                {genre.map(g => (
                                    <Badge key={g} variant="secondary" className="text-xs bg-gray-800 text-gray-300 hover:bg-gray-700 border-gray-700">
                                        {g}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Badge className="bg-purple-900/40 text-purple-300 hover:bg-purple-900/60 border border-purple-700">
                                {screenType}
                            </Badge>
                            <Badge className="bg-blue-900/40 text-blue-300 hover:bg-blue-900/60 border border-blue-700">
                                {audioSystem}
                            </Badge>
                            <Badge className="bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20 border border-yellow-700 flex items-center gap-1">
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

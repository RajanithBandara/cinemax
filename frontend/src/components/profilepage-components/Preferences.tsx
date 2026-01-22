
'use client';

import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import axios, { AxiosError } from 'axios';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const MOVIE_CATEGORIES = [
	'Action',
	'Adventure',
	'Animation',
	'Comedy',
	'Crime',
	'Documentary',
	'Drama',
	'Family',
	'Fantasy',
	'History',
	'Horror',
	'Music',
	'Mystery',
	'Romance',
	'Science Fiction',
	'Thriller',
	'War',
	'Western',
];

type StoredUser = {
	preferredMovieCategories?: string[];
};

export default function ProfilePreferencesPage() {
	const initialSelected = useMemo(() => {
		if (typeof window === 'undefined') return [] as string[];
		const raw = localStorage.getItem('user');
		if (!raw) return [];
		try {
			const u = JSON.parse(raw) as StoredUser;
			return Array.isArray(u.preferredMovieCategories) ? u.preferredMovieCategories : [];
		} catch {
			return [];
		}
	}, []);

	const [selected, setSelected] = useState<string[]>(initialSelected);
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		// Keep in sync if localStorage had values
		setSelected((prev) => (prev.length ? prev : initialSelected));
	}, [initialSelected]);

	const selectedSet = useMemo(() => new Set(selected), [selected]);

	const toggleCategory = (c: string) => {
		setSelected((prev) => {
			const exists = prev.includes(c);
			if (exists) return prev.filter((x) => x !== c);
			if (prev.length >= 3) return prev;
			return [...prev, c];
		});
	};

	const onSave = async () => {
		if (selected.length !== 3) {
			toast.error('Please select exactly 3 preferred movie categories.');
			return;
		}

		const token = localStorage.getItem('auth-token');
		if (!token) {
			toast.error('You are not logged in. Please sign in again.');
			return;
		}

		const authUrl = process.env.NEXT_PUBLIC_AUTH_URL;
		if (!authUrl) {
			toast.error('Missing NEXT_PUBLIC_AUTH_URL in environment.');
			return;
		}

		setSaving(true);
		try {
			await axios.put(
				`${authUrl}/users/preferences`,
				{ preferredMovieCategories: selected },
				{ headers: { Authorization: `Bearer ${token}` } }
			);

			// Update localStorage user copy for UI convenience
			const rawUser = localStorage.getItem('user');
			if (rawUser) {
				try {
					const u = JSON.parse(rawUser);
					localStorage.setItem('user', JSON.stringify({ ...u, preferredMovieCategories: selected }));
				} catch {
					// ignore
				}
			}

			toast.success('Preferred movie categories updated!');
		} catch (error: unknown) {
			const err = error as AxiosError<{ error?: string }>;
			toast.error(err.response?.data?.error || 'Failed to update preferences');
		} finally {
			setSaving(false);
		}
	};

	return (
		<div className="space-y-6">
			<div>
				<h2 className="text-2xl font-bold text-[#000000]">Preferences</h2>
				<p className="text-sm text-gray-600 mt-1">
					Choose your top 3 preferred movie categories for better recommendations.
				</p>
			</div>

			<Card className="border-transparent" style={{border:"transparent", boxShadow:"none"}}>
				<CardHeader className="border-b border-gray-100">
					<CardTitle className="text-xl text-[#000000]">Preferred movie categories</CardTitle>
					<CardDescription className="text-gray-600">Select exactly 3 categories.</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4 pt-6">
					<div className="flex flex-wrap gap-2">
						{MOVIE_CATEGORIES.map((c) => {
							const active = selectedSet.has(c);
							const disabled = !active && selected.length >= 3;

							return (
								<button
									key={c}
									type="button"
									onClick={() => toggleCategory(c)}
									disabled={disabled || saving}
									className={cn(
										'rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4C763B] focus-visible:ring-offset-2 transition-all duration-300',
										disabled && 'opacity-50 cursor-not-allowed'
									)}
								>
									<Badge
										className={cn(
											'px-4 py-2 text-sm font-semibold transition-all duration-300 cursor-pointer',
											active
												? 'bg-[#4C763B] text-white hover:bg-[#4C763B]/90 shadow-md'
												: 'bg-gray-100 text-[#000000] hover:bg-gray-200'
										)}
									>
										{c}
									</Badge>
								</button>
							);
						})}
					</div>

					<div className="flex items-center gap-2 p-4 bg-[#FACE68]/10 rounded-lg border border-[#FACE68]/30">
						<div className="w-2 h-2 bg-[#4C763B] rounded-full"></div>
						<div className="text-sm text-[#000000]">
							Selected: <span className="font-bold text-[#4C763B]">{selected.length}</span> / 3
						</div>
					</div>

					<div className="flex items-center gap-2">
						<Button
							type="button"
							variant="outline"
							onClick={() => setSelected([])}
							disabled={saving}
							className="border-gray-300 text-[#000000] hover:bg-gray-100 font-semibold transition-colors"
						>
							Clear
						</Button>
					</div>
				</CardContent>
				<CardFooter className="justify-end">
					<Button
						onClick={onSave}
						disabled={saving || selected.length !== 3}
						className="bg-[#4C763B] hover:bg-[#4C763B]/90 text-white font-semibold transition-all duration-300 hover:shadow-md disabled:opacity-50"
					>
						{saving ? 'Saving…' : 'Save preferences'}
					</Button>
				</CardFooter>
			</Card>
		</div>
	);
}
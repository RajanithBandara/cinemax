'use client';

import { useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import toast from 'react-hot-toast';
import { useMemo, useState } from 'react';
import axios, { AxiosError } from 'axios';

type ProfileFormState = {
    firstName: string;
    lastName: string;
    email: string;
};

type StoredUser = {
    id?: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    role?: string;
    preferredMovieCategories?: string[];
};

export default function ProfileGeneralPage() {
    const params = useParams<{ id: string }>();

    const storedUser = useMemo(() => {
        if (typeof window === 'undefined') return null;
        const raw = localStorage.getItem('user');
        if (!raw) return null;
        try {
            return JSON.parse(raw) as StoredUser;
        } catch {
            return null;
        }
    }, []);

    const [form, setForm] = useState<ProfileFormState>({
        firstName: storedUser?.firstName ?? '',
        lastName: storedUser?.lastName ?? '',
        email: storedUser?.email ?? '',
    });

    const [saving, setSaving] = useState(false);

    const onSave = async () => {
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
            const res = await axios.put(
                `${authUrl}/users/me`,
                { firstName: form.firstName, lastName: form.lastName, email: form.email },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            const updatedUser = (res.data?.user ?? null) as StoredUser | null;
            if (updatedUser) {
                // Persist latest user shape for other pages (preferences/profile routing)
                const existingRaw = localStorage.getItem('user');
                const existing = existingRaw ? (JSON.parse(existingRaw) as StoredUser) : {};
                localStorage.setItem('user', JSON.stringify({ ...existing, ...updatedUser }));
            }

            toast.success('Profile updated successfully.');
        } catch (error: unknown) {
            const err = error as AxiosError<{ error?: string }>;
            toast.error(err.response?.data?.error || 'Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-[#000000]">General</h2>
                <p className="text-sm text-gray-600 mt-1">Update your personal details. User id: {params?.id}</p>
            </div>

            <Card className="border-transparent" style={{border:"transparent", boxShadow:"none"}}>
                <CardHeader className="border-b border-gray-100">
                    <CardTitle className="text-xl text-[#000000]">Profile information</CardTitle>
                    <CardDescription className="text-gray-600">These details may be used for tickets and notifications.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="firstName" className="text-[#000000] font-semibold">First name</Label>
                            <Input
                                id="firstName"
                                value={form.firstName}
                                onChange={(e) => setForm((s) => ({ ...s, firstName: e.target.value }))}
                                placeholder="First name"
                                className="border-gray-300 focus:border-[#4C763B] focus:ring-[#4C763B] transition-colors"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="lastName" className="text-[#000000] font-semibold">Last name</Label>
                            <Input
                                id="lastName"
                                value={form.lastName}
                                onChange={(e) => setForm((s) => ({ ...s, lastName: e.target.value }))}
                                placeholder="Last name"
                                className="border-gray-300 focus:border-[#4C763B] focus:ring-[#4C763B] transition-colors"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="email" className="text-[#000000] font-semibold">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
                            placeholder="email@example.com"
                            className="border-gray-300 focus:border-[#4C763B] focus:ring-[#4C763B] transition-colors"
                        />
                    </div>
                </CardContent>
                <CardFooter className="justify-end ">
                    <Button
                        onClick={onSave}
                        disabled={saving}
                        className="bg-[#4C763B] hover:bg-[#4C763B]/90 text-white font-semibold transition-all duration-300 hover:shadow-md disabled:opacity-50"
                    >
                        {saving ? 'Saving…' : 'Save changes'}
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
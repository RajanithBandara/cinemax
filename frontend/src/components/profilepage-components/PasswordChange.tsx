'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import toast from 'react-hot-toast';
import { useState } from 'react';
import axios, { AxiosError } from 'axios';

export default function ProfileSecurityPage() {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [saving, setSaving] = useState(false);

    const onSave = async () => {
        if (!newPassword || newPassword.length < 6) {
            toast.error('New password must be at least 6 characters.');
            return;
        }

        if (newPassword !== confirmNewPassword) {
            toast.error('New passwords do not match.');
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
                `${authUrl}/users/change-password`,
                { currentPassword, newPassword },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            toast.success('Password updated successfully.');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmNewPassword('');
        } catch (error: unknown) {
            const err = error as AxiosError<{ error?: string }>;
            toast.error(err.response?.data?.error || 'Failed to update password');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-[#000000]">Security</h2>
                <p className="text-sm text-gray-600 mt-1">Update your password and secure your account.</p>
            </div>

            <Card className="border-transparent" style={{border:"transparent", boxShadow:"none"}}>
                <CardHeader className="border-b border-gray-100">
                    <CardTitle className="text-xl text-[#000000]">Change password</CardTitle>
                    <CardDescription className="text-gray-600">Use a strong password you don&#39;t reuse elsewhere.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                    <div className="space-y-2">
                        <Label htmlFor="currentPassword" className="text-[#000000] font-semibold">Current password</Label>
                        <Input
                            id="currentPassword"
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            placeholder="********"
                            className="border-gray-300 focus:border-[#4C763B] focus:ring-[#4C763B] transition-colors"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="newPassword" className="text-[#000000] font-semibold">New password</Label>
                            <Input
                                id="newPassword"
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="********"
                                className="border-gray-300 focus:border-[#4C763B] focus:ring-[#4C763B] transition-colors"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirmNewPassword" className="text-[#000000] font-semibold">Confirm new password</Label>
                            <Input
                                id="confirmNewPassword"
                                type="password"
                                value={confirmNewPassword}
                                onChange={(e) => setConfirmNewPassword(e.target.value)}
                                placeholder="********"
                                className="border-gray-300 focus:border-[#4C763B] focus:ring-[#4C763B] transition-colors"
                            />
                        </div>
                    </div>

                    <div className="p-4 bg-[#FACE68]/10 rounded-lg border border-[#FACE68]/30">
                        <div className="flex items-start gap-3">
                            <div className="w-5 h-5 rounded-full bg-[#FACE68] flex items-center justify-center flex-shrink-0 mt-0.5">
                                <svg className="w-3 h-3 text-[#000000]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div className="text-sm text-[#000000]">
                                <span className="font-semibold">Password requirements:</span> Minimum 6 characters. Use a combination of letters, numbers, and symbols for better security.
                            </div>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="justify-end">
                    <Button
                        onClick={onSave}
                        disabled={saving}
                        className="bg-[#4C763B] hover:bg-[#4C763B]/90 text-white font-semibold transition-all duration-300 hover:shadow-md disabled:opacity-50"
                    >
                        {saving ? 'Updating…' : 'Update password'}
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
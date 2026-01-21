"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X, Check } from "lucide-react";

interface ImageUploadProps {
    movieId: string;
    onImageUploaded?: () => void;
}

export default function MovieImageUpload({ movieId, onImageUploaded }: ImageUploadProps) {
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const [imageType, setImageType] = useState<"poster" | "banner" | "thumbnail" | "gallery">("poster");
    const [isPrimary, setIsPrimary] = useState(true);

    const MOVIES_BASE = process.env.NEXT_PUBLIC_MOVIES_SERVICE_URL || "http://localhost:4004";

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setSuccess(false);
            setError("");

            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(selectedFile);
        }
    };

    const handleUpload = async () => {
        if (!file) {
            setError("Please select a file");
            return;
        }

        setUploading(true);
        setError("");
        setSuccess(false);

        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("type", imageType);
            formData.append("isPrimary", String(isPrimary));

            const response = await fetch(`${MOVIES_BASE}/api/v1/movies/${movieId}/images`, {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Upload failed");
            }

            setSuccess(true);
            setFile(null);
            setPreview(null);

            // Call callback if provided
            if (onImageUploaded) {
                onImageUploaded();
            }

            // Reset success message after 3 seconds
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Upload failed");
        } finally {
            setUploading(false);
        }
    };

    const handleCancel = () => {
        setFile(null);
        setPreview(null);
        setError("");
        setSuccess(false);
    };

    return (
        <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
            <h3 className="text-xl font-bold mb-4 text-white">Upload Movie Image</h3>

            {/* Image Type Selection */}
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                    Image Type
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(["poster", "banner", "thumbnail", "gallery"] as const).map((type) => (
                        <button
                            key={type}
                            onClick={() => setImageType(type)}
                            className={`px-4 py-2 rounded text-sm font-medium capitalize transition-colors ${
                                imageType === type
                                    ? "bg-yellow-500 text-black"
                                    : "bg-gray-800 text-gray-300 hover:bg-gray-700"
                            }`}
                        >
                            {type}
                        </button>
                    ))}
                </div>
            </div>

            {/* Primary Toggle */}
            <div className="mb-4">
                <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={isPrimary}
                        onChange={(e) => setIsPrimary(e.target.checked)}
                        className="w-4 h-4 text-yellow-500 bg-gray-800 border-gray-700 rounded focus:ring-yellow-500"
                    />
                    <span className="text-sm text-gray-300">Set as primary image</span>
                </label>
            </div>

            {/* File Input */}
            <div className="mb-4">
                <label
                    htmlFor="file-upload"
                    className="flex flex-col items-center justify-center w-full h-48 border-2 border-gray-700 border-dashed rounded-lg cursor-pointer bg-gray-800 hover:bg-gray-750 transition-colors"
                >
                    {preview ? (
                        <div className="relative w-full h-full">
                            <img
                                src={preview}
                                alt="Preview"
                                className="w-full h-full object-contain rounded-lg"
                            />
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <Upload className="w-10 h-10 mb-3 text-gray-400" />
                            <p className="mb-2 text-sm text-gray-400">
                                <span className="font-semibold">Click to upload</span> or drag and drop
                            </p>
                            <p className="text-xs text-gray-500">PNG, JPG, JPEG (MAX. 5MB)</p>
                        </div>
                    )}
                    <input
                        id="file-upload"
                        type="file"
                        className="hidden"
                        accept="image/png,image/jpeg,image/jpg"
                        onChange={handleFileChange}
                    />
                </label>
            </div>

            {/* Selected File Info */}
            {file && (
                <div className="mb-4 p-3 bg-gray-800 rounded-lg">
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <p className="text-sm font-medium text-white truncate">{file.name}</p>
                            <p className="text-xs text-gray-400">
                                {(file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                        </div>
                        <button
                            onClick={handleCancel}
                            className="ml-2 text-gray-400 hover:text-red-500 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="mb-4 p-3 bg-red-950/30 border border-red-900 rounded-lg">
                    <p className="text-sm text-red-400">{error}</p>
                </div>
            )}

            {/* Success Message */}
            {success && (
                <div className="mb-4 p-3 bg-green-950/30 border border-green-900 rounded-lg flex items-center gap-2">
                    <Check className="w-5 h-5 text-green-500" />
                    <p className="text-sm text-green-400">Image uploaded successfully!</p>
                </div>
            )}

            {/* Upload Button */}
            <Button
                onClick={handleUpload}
                disabled={!file || uploading}
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {uploading ? (
                    <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-black border-t-transparent mr-2"></div>
                        Uploading...
                    </>
                ) : (
                    <>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Image
                    </>
                )}
            </Button>
        </div>
    );
}

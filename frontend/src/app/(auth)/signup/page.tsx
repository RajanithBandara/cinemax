"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { ImageSlider } from "@/components/ui/image-slider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import axios, { AxiosError } from "axios";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { PreferredCategoriesDialog } from "@/components/auth/PreferredCategoriesDialog";

const MOVIE_CATEGORIES = [
	"Action",
	"Adventure",
	"Animation",
	"Comedy",
	"Crime",
	"Documentary",
	"Drama",
	"Family",
	"Fantasy",
	"History",
	"Horror",
	"Music",
	"Mystery",
	"Romance",
	"Science Fiction",
	"Thriller",
	"War",
	"Western",
];

export default function SignUpPage() {
	const router = useRouter();
	const [loading, setLoading] = useState(false);
	const [formData, setFormData] = useState({
		firstName: "",
		lastName: "",
		email: "",
		password: "",
		confirmPassword: "",
		role: "user",
	});

	const [preferencesOpen, setPreferencesOpen] = useState(false);
	const [registeredRole, setRegisteredRole] = useState<string | null>(null);

	const AuthURL = process.env.NEXT_PUBLIC_AUTH_URL;

	const redirectAfterOnboarding = (role: string) => {
		if (role === "admin") {
			router.push("/admindashboard");
		} else if (role === "cinemamanager") {
			router.push("/managerdashboard");
		} else {
			router.push("/movies");
		}
	};

	const handleRegister = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		try {
			const res = await axios.post(`${AuthURL}/users/register`, formData);
			const { token, role, user } = res.data;

			// Store in localStorage
			localStorage.setItem("auth-token", token);
			localStorage.setItem("role", role);
			localStorage.setItem("user", JSON.stringify(user));

			// Store in cookie for middleware access (expires in 3 hours)
			document.cookie = `auth-token=${token}; path=/; max-age=10800; SameSite=Strict`;

			toast.success(`Welcome, ${user.firstName}! Your account has been created.`);

			// Open onboarding popup for preferred categories (required)
			setRegisteredRole(role);
			setPreferencesOpen(true);
		} catch (error: unknown) {
			const err = error as AxiosError<{ error: string }>;
			toast.error(err.response?.data?.error || "Registration failed");
		} finally {
			setLoading(false);
		}
	};

	const savePreferredCategories = async (selected: string[]) => {
		const token = localStorage.getItem("auth-token");
		if (!token) {
			toast.error("Missing auth token. Please sign in again.");
			router.replace("/signin");
			return;
		}

		try {
			await axios.put(
				`${AuthURL}/users/preferences`,
				{ preferredMovieCategories: selected },
				{ headers: { Authorization: `Bearer ${token}` } }
			);

			// Also keep a copy in localStorage user for UI convenience
			const rawUser = localStorage.getItem("user");
			if (rawUser) {
				const parsed = JSON.parse(rawUser);
				localStorage.setItem(
					"user",
					JSON.stringify({ ...parsed, preferredMovieCategories: selected })
				);
			}

			toast.success("Preferences saved!");

			if (registeredRole) {
				redirectAfterOnboarding(registeredRole);
			} else {
				router.push("/movies");
			}
		} catch (error: unknown) {
			const err = error as AxiosError<{ error: string }>;
			toast.error(err.response?.data?.error || "Failed to save preferences");
			throw error;
		}
	};

	const images = [
		"https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=900&auto=format&fit=crop&q=60",
		"https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=900&auto=format&fit=crop&q=60",
		"https://images.unsplash.com/photo-1572177191856-3cde618dee1f?w=900&auto=format&fit=crop&q=60",
	];

	return (
		<>
			<PreferredCategoriesDialog
				open={preferencesOpen}
				onOpenChangeAction={(open) => {
					if (!open) return;
					setPreferencesOpen(open);
				}}
				categories={MOVIE_CATEGORIES}
				maxSelect={3}
				onConfirmAction={savePreferredCategories}
			/>

			<div className="w-full h-screen min-h-[700px] flex items-center justify-center bg-background p-4">
				<motion.div
					initial={{ opacity: 0, scale: 0.95 }}
					animate={{ opacity: 1, scale: 1 }}
					className="w-full max-w-5xl h-[700px] grid grid-cols-1 lg:grid-cols-2 rounded-2xl overflow-hidden shadow-2xl border"
				>
					<div className="hidden lg:block">
						<ImageSlider images={images} interval={4000} />
					</div>
					<div className="w-full h-full bg-card flex flex-col items-center justify-center p-8 md:p-12 overflow-y-auto">
						<div className="w-full max-w-sm">
							<h1 className="text-3xl font-bold mb-2">Create an Account</h1>
							<p className="text-muted-foreground mb-8">
								Enter your credentials to sign up.
							</p>
							<form onSubmit={handleRegister} className="space-y-4">
								<div className="grid grid-cols-2 gap-4">
									<Input
										id="firstName"
										placeholder="First Name"
										onChange={(e) =>
											setFormData({ ...formData, firstName: e.target.value })
										}
										required
									/>
									<Input
										id="lastName"
										placeholder="Last Name"
										onChange={(e) =>
											setFormData({ ...formData, lastName: e.target.value })
										}
										required
									/>
								</div>
								<Input
									id="email"
									type="email"
									placeholder="Email"
									onChange={(e) =>
										setFormData({ ...formData, email: e.target.value })
									}
									required
								/>
								<Input
									id="password"
									type="password"
									placeholder="Password"
									onChange={(e) =>
										setFormData({ ...formData, password: e.target.value })
									}
									required
								/>
								<Input
									id="confirmPassword"
									type="password"
									placeholder="Confirm Password"
									onChange={(e) =>
										setFormData({ ...formData, confirmPassword: e.target.value })
									}
									required
								/>
								<Button
									type="submit"
									className="w-full"
									disabled={loading || preferencesOpen}
								>
									{loading ? "Registering..." : "Sign Up"}
								</Button>
							</form>
							<p className="text-center text-sm text-muted-foreground mt-8">
								Already have an account?{" "}
								<button
									type="button"
									onClick={() => router.push("/signin")}
									className="font-medium text-primary hover:underline"
								>
									Sign In
								</button>
							</p>
						</div>
					</div>
				</motion.div>
			</div>
		</>
	);
}

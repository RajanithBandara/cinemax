"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { ImageSlider } from "@/components/ui/image-slider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import axios, { AxiosError } from "axios";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_AUTH_URL}/users/login`, { email, password });
      const { token, role, user } = res.data;

      // Store in localStorage
      localStorage.setItem("auth-token", token);
      localStorage.setItem("role", role);
      localStorage.setItem("user", JSON.stringify(user));

      // Store in cookie for middleware access (expires in 3 hours)
      document.cookie = `auth-token=${token}; path=/; max-age=10800; SameSite=Strict`;

      toast.success(`Welcome back, ${user.firstName}!`);

      if (role === "admin") {
        router.push("/admindashboard");
      } else if (role === "cinemamanager") {
        router.push("/managerdashboard");
      } else {
        router.push("/movies");
      }
    } catch (error: unknown) {
      const err = error as AxiosError<{ error: string }>;
      const errorMessage = err.response?.data?.error || "Login failed";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const images = [

    "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=900&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=900&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1572177191856-3cde618dee1f?w=900&auto=format&fit=crop&q=60"

  ];

  return (
    <div className="w-full h-screen min-h-175 flex items-center justify-center bg-background p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-5xl h-175 grid grid-cols-1 lg:grid-cols-2 rounded-2xl overflow-hidden shadow-2xl border"
      >
        <div className="hidden lg:block">
          <ImageSlider images={images} interval={4000} />
        </div>
        <div className="w-full h-full bg-card flex flex-col items-center justify-center p-8 md:p-12">
          <div className="w-full max-w-sm">
            <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
            <p className="text-muted-foreground mb-8">Enter your credentials to login.</p>
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="email@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" placeholder="**********" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              <Button type="submit" className="w-full h-11 font-semibold" disabled={loading}>
                {loading ? "Logging in..." : "Log In"}
              </Button>
            </form>
            <p className="text-center text-sm text-muted-foreground mt-8">
              Don&apos;t have an account?{" "}
              <button type="button" onClick={() => router.push("/signup")} className="font-medium text-primary hover:underline cursor-pointer">Sign Up</button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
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
      const res = await axios.post("http://localhost:5000/users/login", { email, password });
      const { token, role } = res.data;

      // ✅ ඉතා වැදගත්: Role එක localStorage හි save කළ යුතුමයි
      localStorage.setItem("token", token);
      localStorage.setItem("role", role); 
      
      toast.success("Welcome Back");

      // Role එක අනුව අදාළ පිටුවට Redirect කිරීම
      if (role === "admin") {
        router.push("/addmanager");
      } else {
        router.push("/hero");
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
    "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1754051486494-cfdbf29a589c?w=900&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1504051771394-dd2e66b2e08f?w=900&auto=format&fit=crop&q=60",
  ];

  return (
    <div className="w-full h-screen min-h-[700px] flex items-center justify-center bg-background p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-5xl h-[700px] grid grid-cols-1 lg:grid-cols-2 rounded-2xl overflow-hidden shadow-2xl border"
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
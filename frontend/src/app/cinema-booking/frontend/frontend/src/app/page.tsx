// 'use client';

// import Home from "@/legacy-pages/Home";

// export default function HomePage() {
//   return (
//       <>
//         <Home/>
//       </>
//   );
// }


"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.push("/signin");
  }, [router]);

  return null; 
}


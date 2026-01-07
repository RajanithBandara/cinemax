// "use client";

// import { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import { motion } from "framer-motion";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
// import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
// import { Badge } from "@/components/ui/badge";
// import { UserCog, Trash2, UserPlus, AlertTriangle, Mail } from "lucide-react";
// import axios from "axios";
// import toast from "react-hot-toast";

// interface Manager { _id: string; firstName: string; lastName: string; email: string; }
// interface ErrorData { error: string; }

// export default function AddCinemaManagerPage() {
//   const router = useRouter();
//   const [loading, setLoading] = useState(false);
//   const [authorized, setAuthorized] = useState(false);
//   const [managers, setManagers] = useState<Manager[]>([]);
//   const [formData, setFormData] = useState({ 
//     firstName: "", 
//     lastName: "", 
//     email: "", 
//     password: "", 
//     confirmPassword: "", 
//     role: "cinemamanager" 
//   });

//   useEffect(() => {
//     const role = localStorage.getItem("role");
//     const token = localStorage.getItem("token");
//     if (!token || role !== "admin") {
//       toast.error("Access Denied. Admins Only!");
//       router.push("/");
//     } else {
//       setAuthorized(true);
//       fetchManagers();
//     }
//   }, [router]);

//   const fetchManagers = async () => {
//     const token = localStorage.getItem("token");
//     try {
//       const res = await axios.get("http://localhost:5000/users/managers", {
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       setManagers(res.data);
//     } catch (error) { 
//       console.log(error);
//     }
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (formData.password !== formData.confirmPassword) {
//       toast.error("Passwords do not match!");
//       return;
//     }
//     setLoading(true);
//     const token = localStorage.getItem("token");
//     try {
//       const res = await axios.post(
//         "http://localhost:5000/users/addmanager", 
//         formData, 
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       toast.success(res.data.message || "Manager Added Successfully!");
//       setFormData({ firstName: "", lastName: "", email: "", password: "", confirmPassword: "", role: "cinemamanager" });
//       fetchManagers();
//     } catch (err: unknown) {
//       if (axios.isAxiosError(err)) {
//         const serverError = err.response?.data as ErrorData;
//         toast.error(serverError?.error || "Error adding manager");
//       } else {
//         toast.error("An unexpected error occurred");
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ✅ පොදු deleteUser function එක භාවිතා කිරීම
//   const handleDelete = async (id: string) => {
//     const token = localStorage.getItem("token");
//     try {
//       const res = await axios.delete(`http://localhost:5000/users/${id}`, {
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       toast.success(res.data.message || "Manager deleted successfully!");
//       fetchManagers();
//     } catch { 
//       toast.error("Failed to delete manager"); 
//     }
//   };

//   if (!authorized) return null;

//   return (
//     <div className="w-full h-screen lg:overflow-hidden max-lg:h-auto max-lg:overflow-auto bg-[#f8fafc] p-4 md:p-10 flex flex-col font-sans">
//       <div className="max-w-7xl mx-auto w-full flex flex-col h-full space-y-6">
        
//         <div className="border-b pb-4 flex items-end justify-between gap-4 flex-shrink-0">
//           <div className="text-left">
//             <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-slate-900 flex items-center gap-3 text-left">
//               <UserCog className="size-8 md:size-10 text-slate-900" /> User Management
//             </h1>
//             <p className="text-slate-500 text-sm md:text-lg mt-1 font-medium text-left">
//               Manage and register your cinema administration team.
//             </p>
//           </div>
//           <Badge variant="secondary" className="h-9 px-5 text-sm font-bold bg-white border border-slate-100 text-slate-900 shadow-sm rounded-full mb-1">
//             {managers.length} Total Managers
//           </Badge>
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch flex-grow lg:overflow-hidden pb-4">
          
//           <motion.div 
//             initial={{ opacity: 0, y: 20 }} 
//             animate={{ opacity: 1, y: 0 }} 
//             className="lg:col-span-5 bg-white rounded-2xl md:rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8 flex flex-col justify-center flex-shrink-0"
//           >
//             <h2 className="text-lg md:text-xl font-bold mb-6 text-slate-800 flex items-center gap-2 text-left">
//               <UserPlus className="size-5 md:size-6" /> Add New Manager
//             </h2>
//             <form onSubmit={handleSubmit} className="space-y-4">
//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                 <Input placeholder="First Name" value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} required className="rounded-xl h-11" />
//                 <Input placeholder="Last Name" value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} required className="rounded-xl h-11" />
//               </div>
//               <Input type="email" placeholder="Email Address" className="rounded-xl h-11" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
//               <Input type="password" placeholder="Password" className="rounded-xl h-11" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required />
//               <Input type="password" placeholder="Confirm Password" className="rounded-xl h-11" value={formData.confirmPassword} onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})} required />
//               <Button type="submit" className="w-full h-12 font-bold rounded-xl bg-slate-900 hover:bg-slate-800 transition-colors" disabled={loading}>
//                 {loading ? "Processing..." : "Register Manager"}
//               </Button>
//             </form>
//           </motion.div>

//           <motion.div 
//             initial={{ opacity: 0, x: 20 }} 
//             animate={{ opacity: 1, x: 0 }} 
//             className="lg:col-span-7 bg-white rounded-2xl md:rounded-3xl shadow-sm border border-slate-100 flex flex-col overflow-hidden"
//           >
//             <div className="p-6 border-b bg-slate-50/50 flex items-center justify-between flex-shrink-0">
//               <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 text-left">
//                 <UserCog className="size-5 text-slate-800" /> Manager Directory
//               </h2>
//             </div>
            
//             <div className="flex-grow overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200" style={{ maxHeight: 'calc(100vh - 300px)' }}>
//               <Table className="relative border-collapse w-full">
//                 <TableHeader className="sticky top-0 z-10 bg-white shadow-[0_1px_0_0_rgba(0,0,0,0.1)]">
//                   <TableRow className="bg-white hover:bg-white transition-none">
//                     <TableHead className="py-5 px-8 font-bold text-slate-700 text-left text-base bg-white border-b">Manager Details</TableHead>
//                     <TableHead className="py-5 px-8 font-bold text-slate-700 text-left text-base bg-white border-b">Status</TableHead>
//                     <TableHead className="py-5 px-8 text-right font-bold text-slate-700 text-base bg-white border-b">Actions</TableHead>
//                   </TableRow>
//                 </TableHeader>

//                 <TableBody>
//                   {managers.length > 0 ? (
//                     managers.map((m) => (
//                       <TableRow key={m._id} className="group border-b border-slate-50 hover:bg-slate-50/80 transition-all duration-200">
//                         <TableCell className="py-5 px-8 text-slate-900 text-left">
//                           <div className="flex items-center gap-4 text-left">
//                             <div className="size-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-900 font-bold uppercase border border-slate-200 group-hover:bg-slate-900 group-hover:text-white transition-all shrink-0">
//                               {m.firstName[0]}{m.lastName[0]}
//                             </div>
//                             <div className="flex flex-col text-left">
//                               <span className="font-bold text-sm md:text-base tracking-tight leading-none text-slate-900 truncate max-w-[200px]">
//                                 {m.firstName} {m.lastName}
//                               </span>
//                               <div className="flex items-center gap-1.5 mt-1 text-slate-500">
//                                 <Mail className="size-3.5" />
//                                 <span className="text-xs md:text-sm font-medium truncate max-w-[200px]">{m.email}</span>
//                               </div>
//                             </div>
//                           </div>
//                         </TableCell>
//                         <TableCell className="py-5 px-8 text-left">
//                           <Badge className="bg-green-50 text-green-700 border-green-200 hover:bg-green-50 font-semibold px-3 rounded-lg border">
//                             Active Manager
//                           </Badge>
//                         </TableCell>
//                         <TableCell className="text-right py-5 px-8">
//                           <AlertDialog>
//                             <AlertDialogTrigger asChild>
//                               <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
//                                 <Trash2 className="size-4 md:size-5" />
//                               </Button>
//                             </AlertDialogTrigger>
//                             <AlertDialogContent className="rounded-[28px] max-w-[90vw] sm:max-w-[420px] p-8 border-none shadow-2xl bg-white animate-in fade-in zoom-in duration-300">
//                               <AlertDialogHeader className="flex flex-col items-center justify-center space-y-4 text-center">
//                                 <div className="p-4 bg-red-50 rounded-full ring-8 ring-red-50/50">
//                                   <AlertTriangle className="size-8 text-red-600" />
//                                 </div>
//                                 <div className="space-y-2">
//                                   <AlertDialogTitle className="text-2xl font-bold tracking-tight text-slate-900 text-center">Confirm Deletion</AlertDialogTitle>
//                                   <AlertDialogDescription className="text-slate-500 text-base leading-relaxed text-center">
//                                     Are you sure you want to remove <span className="font-bold text-slate-900">{m.firstName} {m.lastName}</span>? This action cannot be undone.
//                                   </AlertDialogDescription>
//                                 </div>
//                               </AlertDialogHeader>
//                               <AlertDialogFooter className="mt-8 flex flex-col sm:flex-row gap-3">
//                                 <AlertDialogCancel className="flex-1 h-12 rounded-2xl border-slate-200 bg-white text-slate-600 font-semibold m-0 transition-all">Cancel</AlertDialogCancel>
//                                 <AlertDialogAction onClick={() => handleDelete(m._id)} className="flex-1 h-12 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-semibold shadow-lg shadow-red-200 m-0 transition-all">Yes, Delete</AlertDialogAction>
//                               </AlertDialogFooter>
//                             </AlertDialogContent>
//                           </AlertDialog>
//                         </TableCell>
//                       </TableRow>
//                     ))
//                   ) : (
//                     <TableRow>
//                       <TableCell colSpan={3} className="text-center py-24 text-slate-400 italic font-medium">No cinema managers found.</TableCell>
//                     </TableRow>
//                   )}
//                 </TableBody>
//               </Table>
//             </div>
//           </motion.div>
//         </div>
//       </div>
//     </div>
//   );
// }



"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { UserCog, Trash2, UserPlus, AlertTriangle, Mail, Search } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";

interface Manager { _id: string; firstName: string; lastName: string; email: string; }
interface ErrorData { error: string; }

export default function AddCinemaManagerPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [managers, setManagers] = useState<Manager[]>([]);
  const [searchQuery, setSearchQuery] = useState(""); 
  const [formData, setFormData] = useState({ 
    firstName: "", 
    lastName: "", 
    email: "", 
    password: "", 
    confirmPassword: "", 
    role: "cinemamanager" 
  });

  useEffect(() => {
    const role = localStorage.getItem("role");
    const token = localStorage.getItem("token");
    if (!token || role !== "admin") {
      toast.error("Access Denied. Admins Only!");
      router.push("/");
    } else {
      setAuthorized(true);
      fetchManagers();
    }
  }, [router]);

  const fetchManagers = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await axios.get("http://localhost:5000/users/managers", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setManagers(res.data);
    } catch (error) { 
      console.log(error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const res = await axios.post(
        "http://localhost:5000/users/addmanager", 
        formData, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(res.data.message || "Manager Added Successfully!");
      setFormData({ firstName: "", lastName: "", email: "", password: "", confirmPassword: "", role: "cinemamanager" });
      fetchManagers();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const serverError = err.response?.data as ErrorData;
        toast.error(serverError?.error || "Error adding manager");
      } else {
        toast.error("An unexpected error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const token = localStorage.getItem("token");
    try {
      const res = await axios.delete(`http://localhost:5000/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(res.data.message || "Manager deleted successfully!");
      fetchManagers();
    } catch { 
      toast.error("Failed to delete manager"); 
    }
  };

  // 🔍 සෙවුම් පුවරුවට අනුව ලැයිස්තුව Filter කරන Logic එක
  const filteredManagers = managers.filter((m) =>
    `${m.firstName} ${m.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!authorized) return null;

  return (
    <div className="w-full h-screen lg:overflow-hidden max-lg:h-auto max-lg:overflow-auto bg-[#f8fafc] p-4 md:p-10 flex flex-col font-sans">
      <div className="max-w-7xl mx-auto w-full flex flex-col h-full space-y-6">
        
        {/* Header Section */}
        <div className="border-b pb-4 flex items-end justify-between gap-4 flex-shrink-0">
          <div className="text-left">
            <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-slate-900 flex items-center gap-3 text-left">
              <UserCog className="size-8 md:size-10 text-slate-900" /> User Management
            </h1>
            <p className="text-slate-500 text-sm md:text-lg mt-1 font-medium text-left">
              Manage and register your cinema administration team.
            </p>
          </div>
          <Badge variant="secondary" className="h-9 px-5 text-sm font-bold bg-white border border-slate-100 text-slate-900 shadow-sm rounded-full mb-1">
            {managers.length} Total Managers
          </Badge>
        </div>

        {/* 🔍 Search Bar Section */}
        <div className="flex justify-center w-full flex-shrink-0">
          <div className="relative w-full max-w-lg text-left">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
            <Input 
              placeholder="Search managers by name or email..." 
              className="pl-11 h-12 rounded-2xl border-slate-200 bg-white shadow-sm focus:ring-slate-900 transition-all w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch flex-grow lg:overflow-hidden pb-4">
          
          {/* Add Form Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="lg:col-span-5 bg-white rounded-2xl md:rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8 flex flex-col justify-center flex-shrink-0"
          >
            <h2 className="text-lg md:text-xl font-bold mb-6 text-slate-800 flex items-center gap-2 text-left">
              <UserPlus className="size-5 md:size-6" /> Add New Manager
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input placeholder="First Name" value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} required className="rounded-xl h-11" />
                <Input placeholder="Last Name" value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} required className="rounded-xl h-11" />
              </div>
              <Input type="email" placeholder="Email Address" className="rounded-xl h-11" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
              <Input type="password" placeholder="Password" className="rounded-xl h-11" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required />
              <Input type="password" placeholder="Confirm Password" className="rounded-xl h-11" value={formData.confirmPassword} onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})} required />
              <Button type="submit" className="w-full h-12 font-bold rounded-xl bg-slate-900 hover:bg-slate-800 transition-colors" disabled={loading}>
                {loading ? "Processing..." : "Register Manager"}
              </Button>
            </form>
          </motion.div>

          {/* List Section */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }} 
            animate={{ opacity: 1, x: 0 }} 
            className="lg:col-span-7 bg-white rounded-2xl md:rounded-3xl shadow-sm border border-slate-100 flex flex-col overflow-hidden"
          >
            <div className="p-6 border-b bg-slate-50/50 flex items-center justify-between flex-shrink-0">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 text-left">
                <UserCog className="size-5 text-slate-800" /> Manager Directory
              </h2>
              {/* සෙවුම් ප්‍රතිඵල ගණන පෙන්වීමට */}
              <Badge variant="outline" className="font-semibold">{filteredManagers.length} Found</Badge>
            </div>
            
            <div className="flex-grow overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200" style={{ maxHeight: 'calc(100vh - 300px)' }}>
              <Table className="relative border-collapse w-full">
                <TableHeader className="sticky top-0 z-10 bg-white shadow-[0_1px_0_0_rgba(0,0,0,0.1)]">
                  {/* Table header row */}
                </TableHeader>

                <TableBody>
                  {filteredManagers.length > 0 ? (
                    filteredManagers.map((m) => (
                      <TableRow key={m._id} className="group border-b border-slate-50 hover:bg-slate-50/80 transition-all duration-200">
                        <TableCell className="py-5 px-8 text-slate-900 text-left">
                          <div className="flex items-center gap-4 text-left">
                            <div className="size-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-900 font-bold uppercase border border-slate-200 group-hover:bg-slate-900 group-hover:text-white transition-all shrink-0">
                              {m.firstName[0]}{m.lastName[0]}
                            </div>
                            <div className="flex flex-col text-left">
                              <span className="font-bold text-sm md:text-base tracking-tight leading-none text-slate-900 truncate max-w-[200px]">
                                {m.firstName} {m.lastName}
                              </span>
                              <div className="flex items-center gap-1.5 mt-1 text-slate-500">
                                <Mail className="size-3.5" />
                                <span className="text-xs md:text-sm font-medium truncate max-w-[200px]">{m.email}</span>
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-5 px-8 text-left">
                          <Badge className="bg-green-50 text-green-700 border-green-200 hover:bg-green-50 font-semibold px-3 rounded-lg border">
                            Active Manager
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right py-5 px-8">
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
                                <Trash2 className="size-4 md:size-5" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="rounded-[28px] max-w-[90vw] sm:max-w-[420px] p-8 border-none shadow-2xl bg-white animate-in fade-in zoom-in duration-300">
                              <AlertDialogHeader className="flex flex-col items-center justify-center space-y-4 text-center">
                                <div className="p-4 bg-red-50 rounded-full ring-8 ring-red-50/50">
                                  <AlertTriangle className="size-8 text-red-600" />
                                </div>
                                <div className="space-y-2">
                                  <AlertDialogTitle className="text-2xl font-bold tracking-tight text-slate-900 text-center">Confirm Deletion</AlertDialogTitle>
                                  <AlertDialogDescription className="text-slate-500 text-base leading-relaxed text-center">
                                    Are you sure you want to remove <span className="font-bold text-slate-900">{m.firstName} {m.lastName}</span>? This action cannot be undone.
                                  </AlertDialogDescription>
                                </div>
                              </AlertDialogHeader>
                              <AlertDialogFooter className="mt-8 flex flex-col sm:flex-row gap-3">
                                <AlertDialogCancel className="flex-1 h-12 rounded-2xl border-slate-200 bg-white text-slate-600 font-semibold m-0 transition-all">Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(m._id)} className="flex-1 h-12 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-semibold shadow-lg shadow-red-200 m-0 transition-all">Yes, Delete</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-24 text-slate-400 italic font-medium">
                        {searchQuery ? "No matching managers found." : "No cinema managers found."}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
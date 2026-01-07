"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Table, TableBody, TableCell,TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Users, UserCheck, Ban, Unlock, AlertTriangle, CheckCircle2, Search, Mail, Trash2 } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";

interface UserData { _id: string; firstName: string; lastName: string; email: string; isBlocked: boolean; }

export default function AllUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<UserData[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<UserData[]>([]);
  const [authorized, setAuthorized] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchData = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const [usersRes, blockedRes] = await Promise.all([
        axios.get("http://localhost:5000/users/all-users", { headers: { Authorization: `Bearer ${token}` } }),
        axios.get("http://localhost:5000/users/blocked-users", { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setUsers(usersRes.data.filter((u: UserData) => !u.isBlocked));
      setBlockedUsers(blockedRes.data);
      setAuthorized(true);
    } catch {
      toast.error("Failed to load data");
      router.push("/");
    }
  }, [router]);

  useEffect(() => {
    const role = localStorage.getItem("role");
    const token = localStorage.getItem("token");
    if (!token || role !== "admin") {
      toast.error("Access Denied!");
      router.push("/");
    } else {
      (async () => { await fetchData(); })();
    }
  }, [router, fetchData]);

  const handleBlockToggle = async (id: string) => {
    const token = localStorage.getItem("token");
    try {
      const res = await axios.put(`http://localhost:5000/users/block/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(res.data.message);
      fetchData();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleDeleteUser = async (id: string) => {
    const token = localStorage.getItem("token");
    try {
      const res = await axios.delete(`http://localhost:5000/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(res.data.message || "User deleted successfully!");
      fetchData();
    } catch {
      toast.error("Failed to delete user");
    }
  };

  const filteredUsers = users.filter(u => 
    `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredBlockedUsers = blockedUsers.filter(u => 
    `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!authorized) return null;

  return (
    <div className="w-full h-screen lg:overflow-hidden max-lg:h-auto max-lg:overflow-auto bg-[#f8fafc] p-4 md:p-10 flex flex-col font-sans text-left">
      <div className="max-w-7xl mx-auto w-full flex flex-col h-full space-y-6">
        
        <div className="border-b pb-4 flex items-end justify-between gap-4 flex-shrink-0">
          <div className="text-left">
            <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-slate-900 flex items-center gap-3 text-left">
              <Users className="size-8 md:size-10 text-slate-900" /> User Administration
            </h1>
            <p className="text-slate-500 text-sm md:text-lg mt-1 font-medium text-left">
              Manage user access and account restrictions from a central dashboard.
            </p>
          </div>
          <Badge variant="secondary" className="h-9 px-5 text-sm font-bold bg-white border border-slate-100 text-slate-900 shadow-sm rounded-full mb-1">
            {users.length + blockedUsers.length} Total Users
          </Badge>
        </div>

        <div className="flex justify-center w-full flex-shrink-0">
          <div className="relative w-full max-w-lg text-left">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
            <Input 
              placeholder="Search users by name or email..." 
              className="pl-11 h-12 rounded-2xl border-slate-200 bg-white shadow-sm focus:ring-slate-900 transition-all w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch flex-grow lg:overflow-hidden pb-4 text-left">
          
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-6 bg-white rounded-2xl md:rounded-3xl shadow-sm border border-slate-100 flex flex-col overflow-hidden">
            <div className="p-6 border-b bg-green-50/60 flex items-center justify-between flex-shrink-0">
              <h2 className="text-lg md:text-xl font-bold text-slate-800 flex items-center gap-2 text-left">
                <UserCheck className="size-5 text-green-600" /> Registered Users
              </h2>
              <Badge variant="secondary" className="px-3 py-1 font-semibold bg-green-50 border-none text-green-600">{filteredUsers.length} Active</Badge>
            </div>
            
            <div className="flex-grow overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
              <Table className="relative border-collapse w-full">
                <TableHeader className="sticky top-0 z-10 bg-white shadow-[0_1px_0_0_rgba(0,0,0,0.1)]">
                  {/* Table header row */}
                </TableHeader>
                <TableBody>
                  {filteredUsers.length > 0 ? filteredUsers.map((user) => (
                    <TableRow key={user._id} className="group border-b border-slate-50 hover:bg-slate-50/80 transition-all duration-200 text-left">
                      <TableCell className="py-5 px-8 text-slate-900 text-left">
                        <div className="flex items-center gap-4 text-left">
                          <div className="size-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-900 font-bold uppercase border border-slate-200 group-hover:bg-slate-900 group-hover:text-white transition-all shrink-0">{user.firstName[0]}{user.lastName[0]}</div>
                          <div className="flex flex-col text-left"><span className="font-bold text-sm md:text-base tracking-tight leading-none text-slate-900">{user.firstName} {user.lastName}</span>
                          <div className="flex items-center gap-1.5 mt-1 text-slate-500"><Mail className="size-3.5" /><span className="text-xs md:text-sm font-medium">{user.email}</span></div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-5 px-8 text-right">
                        <div className="flex items-center justify-end gap-2 text-left">
                          <AlertDialog>
                            <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-red-600 hover:bg-red-50 rounded-xl transition-all"><Ban className="size-4 md:size-5" /></Button></AlertDialogTrigger>
                            <AlertDialogContent className="rounded-[28px] max-w-[90vw] sm:max-w-[420px] p-8 border-none shadow-2xl bg-white text-center">
                              <AlertDialogHeader className="flex flex-col items-center justify-center space-y-4 text-center">
                                <div className="p-4 bg-red-50 rounded-full ring-8 ring-red-50/50"><AlertTriangle className="size-8 text-red-600" /></div>
                                <div className="space-y-2 text-center"><AlertDialogTitle className="text-2xl font-bold tracking-tight text-slate-900 text-center">Confirm Block</AlertDialogTitle><AlertDialogDescription className="text-slate-500 text-base leading-relaxed text-center">Are you sure you want to block <span className="font-bold text-slate-900">{user.firstName} {user.lastName}</span>?</AlertDialogDescription></div>
                              </AlertDialogHeader>
                              <AlertDialogFooter className="mt-8 flex flex-col sm:flex-row gap-3"><AlertDialogCancel className="flex-1 h-12 rounded-2xl border-slate-200 bg-white text-slate-600 font-semibold m-0 transition-all">Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleBlockToggle(user._id)} className="flex-1 h-12 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-semibold shadow-lg shadow-red-200 m-0 transition-all">Yes, Block</AlertDialogAction></AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                          <AlertDialog>
                            <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"><Trash2 className="size-4 md:size-5" /></Button></AlertDialogTrigger>
                            <AlertDialogContent className="rounded-[28px] max-w-[90vw] sm:max-w-[420px] p-8 border-none shadow-2xl bg-white text-center">
                              <AlertDialogHeader className="flex flex-col items-center justify-center space-y-4 text-center">
                                <div className="p-4 bg-red-50 rounded-full ring-8 ring-red-50/50"><AlertTriangle className="size-8 text-red-600" /></div>
                                <div className="space-y-2 text-center"><AlertDialogTitle className="text-2xl font-bold tracking-tight text-slate-900 text-center">Confirm Deletion</AlertDialogTitle><AlertDialogDescription className="text-slate-500 text-base leading-relaxed text-center">Delete <span className="font-bold text-slate-900">{user.firstName} {user.lastName}</span> permanently?</AlertDialogDescription></div>
                              </AlertDialogHeader>
                              <AlertDialogFooter className="mt-8 flex flex-col sm:flex-row gap-3"><AlertDialogCancel className="flex-1 h-12 rounded-2xl border-slate-200 bg-white text-slate-600 font-semibold m-0 transition-all">Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleDeleteUser(user._id)} className="flex-1 h-12 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-semibold shadow-lg shadow-red-200 m-0 transition-all">Yes, Delete</AlertDialogAction></AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow><TableCell colSpan={2} className="text-center py-20 text-slate-400 italic bg-white border-none">No matching users found.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-6 bg-white rounded-2xl md:rounded-3xl shadow-sm border border-slate-100 flex flex-col overflow-hidden text-left">
            <div className="p-6 border-b bg-red-50/50 flex items-center justify-between flex-shrink-0 text-left">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 text-left"><Ban className="size-5 text-red-600" /> Blocked Users</h2>
              <Badge variant="destructive" className="px-3 py-1 font-semibold bg-red-50 border-none text-red-600">{filteredBlockedUsers.length} Restricted</Badge>
            </div>
            
            <div className="flex-grow overflow-y-auto scroll-smooth scrollbar-thin scrollbar-thumb-slate-200 text-left">
              <Table className="relative border-separate border-spacing-0 w-full text-left">
                <TableHeader className="sticky top-0 z-10 bg-white shadow-[0_1px_0_0_rgba(0,0,0,0.1)]">
                  {/* Table header row */}
                </TableHeader>
                <TableBody>
                  {filteredBlockedUsers.length > 0 ? filteredBlockedUsers.map((user) => (
                    <TableRow key={user._id} className="group border-b border-slate-50 hover:bg-slate-50/80 transition-all duration-200 text-left">
                      <TableCell className="py-5 px-8 text-left">
                        <div className="flex items-center gap-4 grayscale opacity-70 text-left">
                          <div className="size-10 rounded-full bg-slate-200 flex items-center justify-center font-bold uppercase border border-slate-300 shrink-0 text-sm">{user.firstName[0]}{user.lastName[0]}</div>
                          <div className="flex flex-col text-left"><span className="font-bold text-sm md:text-base text-slate-600 leading-none">{user.firstName} {user.lastName}</span>
                          <div className="flex items-center gap-1.5 mt-1 text-slate-500"><Mail className="size-3.5" /><span className="text-slate-400 text-xs md:text-sm mt-1">{user.email}</span></div></div>
                        </div>
                      </TableCell>
                      <TableCell className="py-5 px-8 text-right">
                        <div className="flex items-center justify-end gap-2 text-left">
                          <AlertDialog>
                            <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-green-600 hover:text-green-700 hover:bg-green-50 rounded-xl transition-all"><Unlock className="size-4 md:size-5" /></Button></AlertDialogTrigger>
                            <AlertDialogContent className="rounded-[28px] max-w-[90vw] sm:max-w-[420px] p-8 border-none shadow-2xl bg-white text-center">
                              <AlertDialogHeader className="flex flex-col items-center justify-center space-y-4 text-center"><div className="p-4 bg-green-50 rounded-full ring-8 ring-green-50/50 text-center"><CheckCircle2 className="size-8 text-green-600" /></div><div className="space-y-2 text-center"><AlertDialogTitle className="text-2xl font-bold tracking-tight text-slate-900 text-center">Restore Access</AlertDialogTitle><AlertDialogDescription className="text-slate-500 text-base leading-relaxed text-center">Restore access for <span className="font-bold text-slate-900 text-center">{user.firstName} {user.lastName}</span>?</AlertDialogDescription></div></AlertDialogHeader>
                              <AlertDialogFooter className="mt-8 flex flex-col sm:flex-row gap-3 text-center"><AlertDialogCancel className="flex-1 h-12 rounded-2xl border-slate-200 bg-white text-slate-600 font-semibold m-0 transition-all">Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleBlockToggle(user._id)} className="flex-1 h-12 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-semibold shadow-lg shadow-green-200 m-0 transition-all">Confirm</AlertDialogAction></AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                          <AlertDialog>
                            <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"><Trash2 className="size-4 md:size-5" /></Button></AlertDialogTrigger>
                            <AlertDialogContent className="rounded-[28px] max-w-[90vw] sm:max-w-[420px] p-8 border-none shadow-2xl bg-white text-center">
                              <AlertDialogHeader className="flex flex-col items-center justify-center space-y-4 text-center">
                                <div className="p-4 bg-red-50 rounded-full ring-8 ring-red-50/50"><AlertTriangle className="size-8 text-red-600" /></div>
                                <div className="space-y-2 text-center"><AlertDialogTitle className="text-2xl font-bold tracking-tight text-slate-900 text-center">Confirm Deletion</AlertDialogTitle><AlertDialogDescription className="text-slate-500 text-base leading-relaxed text-center">Delete <span className="font-bold text-slate-900">{user.firstName} {user.lastName}</span> permanently?</AlertDialogDescription></div>
                              </AlertDialogHeader>
                              <AlertDialogFooter className="mt-8 flex flex-col sm:flex-row gap-3 text-center"><AlertDialogCancel className="flex-1 h-12 rounded-2xl border-slate-200 bg-white text-slate-600 font-semibold m-0 transition-all">Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleDeleteUser(user._id)} className="flex-1 h-12 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-semibold shadow-lg shadow-red-200 m-0 transition-all">Yes, Delete</AlertDialogAction></AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow><TableCell colSpan={2} className="text-center py-24 text-slate-400 italic font-medium bg-white border-none">No matching blocked users found.</TableCell></TableRow>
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
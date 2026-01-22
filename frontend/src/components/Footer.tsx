import {Facebook, Film, Instagram, Twitter, Youtube} from "lucide-react";

export default function Footer(){
    return(
        <>
            <footer className="border-t border-slate-200 bg-white">
                <div className="mx-auto max-w-7xl px-6 py-10">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
                        {/* Brand */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-2">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900">
                                    <Film className="h-5 w-5 text-white" />
                                </div>
                                <span className="text-xl font-black tracking-tight text-slate-900">
                                CinemaX
                              </span>
                            </div>
                            <p className="text-sm text-slate-500 leading-relaxed font-medium">
                                Premium movie booking experience with a clean, modern
                                cinema-brand feel.
                            </p>
                        </div>

                        {/* Quick Links */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">
                                Quick Links
                            </h3>
                            <ul className="mt-3 space-y-2 text-sm font-bold">
                                {["Movies", "Cinemas", "Offers", "Gift Cards"].map((t) => (
                                    <li key={t}>
                                        <button className="text-slate-600 hover:text-slate-900 transition-colors">
                                            {t}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Support */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">
                                Support
                            </h3>
                            <ul className="mt-3 space-y-2 text-sm font-bold">
                                {["FAQ", "Contact Us", "Terms & Conditions", "Privacy Policy"].map(
                                    (t) => (
                                        <li key={t}>
                                            <button className="text-slate-600 hover:text-slate-900 transition-colors">
                                                {t}
                                            </button>
                                        </li>
                                    )
                                )}
                            </ul>
                        </div>

                        {/* Contact + Social */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">
                                Contact Details
                            </h3>
                            <ul className="mt-3 space-y-2 text-sm text-slate-600 font-bold">
                                <li>123 Cinema Plaza, Film District</li>
                                <li>+94 11 234 5678</li>
                                <li>support@cinemax.com</li>
                            </ul>

                            <div className="mt-8 flex items-center gap-4">
                                <button
                                    aria-label="Facebook"
                                    className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                                >
                                    <Facebook className="h-4 w-4" />
                                </button>

                                <button
                                    aria-label="Instagram"
                                    className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                                >
                                    <Instagram className="h-4 w-4" />
                                </button>

                                <button
                                    aria-label="Twitter"
                                    className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                                >
                                    <Twitter className="h-4 w-4" />
                                </button>

                                <button
                                    aria-label="YouTube"
                                    className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                                >
                                    <Youtube className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="mt-5 pt-8 border-t border-slate-100 flex flex-col md:flex-row items-center justify-center gap-3">
                        <p className="text-xs font-bold text-slate-400 text-center uppercase tracking-widest">
                            © {new Date().getFullYear()} CinemaX. All rights reserved.
                        </p>
                    </div>
                </div>
            </footer>
        </>
    )
}

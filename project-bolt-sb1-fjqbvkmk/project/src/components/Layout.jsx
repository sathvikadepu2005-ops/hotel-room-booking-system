import { useState } from "react";
import { Menu, X, LogOut, Calendar, Home as HomeIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { navigate } from "../lib/router";

export function Header() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <button onClick={() => navigate("/")} className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-lg bg-rose-600 flex items-center justify-center text-white font-bold text-lg group-hover:scale-105 transition-transform">
              S
            </div>
            <span className="text-xl font-bold text-gray-900 tracking-tight">
              StayEase<span className="text-rose-600">.</span>
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-1">
            <button onClick={() => navigate("/")} className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">Home</button>
            <button onClick={() => navigate("/hotels")} className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">All Hotels</button>
            {user && (
              <button onClick={() => navigate("/bookings")} className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">My Trips</button>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <div className="relative">
                <button onClick={() => setMenuOpen(!menuOpen)} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all">
                  <div className="w-7 h-7 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center text-sm font-semibold">
                    {user.email?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-gray-700 max-w-[140px] truncate">{user.email}</span>
                </button>
                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-20">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-xs text-gray-500">Signed in as</p>
                        <p className="text-sm font-medium text-gray-900 truncate">{user.email}</p>
                      </div>
                      <button onClick={() => { setMenuOpen(false); navigate("/bookings"); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                        <Calendar className="w-4 h-4" /> My Trips
                      </button>
                      <button onClick={() => { setMenuOpen(false); signOut(); navigate("/"); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50">
                        <LogOut className="w-4 h-4" /> Sign out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                <button onClick={() => navigate("/login")} className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-rose-600 transition-colors">Sign in</button>
                <button onClick={() => navigate("/signup")} className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors shadow-sm">Sign up</button>
              </>
            )}
          </div>

          <button onClick={() => setOpen(!open)} className="md:hidden p-2 text-gray-700">
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {open && (
          <div className="md:hidden border-t border-gray-100 py-3 space-y-1">
            <button onClick={() => { setOpen(false); navigate("/"); }} className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg">
              <HomeIcon className="w-4 h-4" /> Home
            </button>
            <button onClick={() => { setOpen(false); navigate("/hotels"); }} className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg">
              All Hotels
            </button>
            {user && (
              <button onClick={() => { setOpen(false); navigate("/bookings"); }} className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg">
                <Calendar className="w-4 h-4" /> My Trips
              </button>
            )}
            {user ? (
              <button onClick={() => { setOpen(false); signOut(); navigate("/"); }} className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 rounded-lg">
                <LogOut className="w-4 h-4" /> Sign out
              </button>
            ) : (
              <div className="flex gap-2 px-3 pt-2">
                <button onClick={() => { setOpen(false); navigate("/login"); }} className="flex-1 px-4 py-2 text-sm font-medium text-rose-600 border border-rose-200 rounded-lg">Sign in</button>
                <button onClick={() => { setOpen(false); navigate("/signup"); }} className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-rose-600 rounded-lg">Sign up</button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-lg bg-rose-600 flex items-center justify-center text-white font-bold text-lg">S</div>
              <span className="text-xl font-bold text-white">StayEase<span className="text-rose-500">.</span></span>
            </div>
            <p className="text-sm leading-relaxed">Find your perfect stay across India. From luxury resorts to budget hotels — book in minutes.</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Company</h4>
            <ul className="space-y-2 text-sm">
              <li className="hover:text-white cursor-pointer">About us</li>
              <li className="hover:text-white cursor-pointer">Careers</li>
              <li className="hover:text-white cursor-pointer">Press</li>
              <li className="hover:text-white cursor-pointer">Blog</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Support</h4>
            <ul className="space-y-2 text-sm">
              <li className="hover:text-white cursor-pointer">Help center</li>
              <li className="hover:text-white cursor-pointer">Cancellation</li>
              <li className="hover:text-white cursor-pointer">Refunds</li>
              <li className="hover:text-white cursor-pointer">Contact</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Policies</h4>
            <ul className="space-y-2 text-sm">
              <li className="hover:text-white cursor-pointer">Privacy</li>
              <li className="hover:text-white cursor-pointer">Terms</li>
              <li className="hover:text-white cursor-pointer">Security</li>
              <li className="hover:text-white cursor-pointer">Cookies</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-10 pt-6 text-sm text-center">
          © {new Date().getFullYear()} StayEase. Built for demonstration.
        </div>
      </div>
    </footer>
  );
}

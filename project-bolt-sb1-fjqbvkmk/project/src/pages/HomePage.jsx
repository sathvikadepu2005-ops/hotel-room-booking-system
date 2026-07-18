import { useEffect, useState } from "react";
import { SearchBar } from "../components/SearchBar";
import { HotelCard } from "../components/HotelCard";
import { supabase } from "../lib/supabase";
import { navigate } from "../lib/router";
import { Building2, ShieldCheck, Wallet, Headphones } from "lucide-react";

const CITIES = [
  { name: "Delhi", image: "https://images.pexels.com/photos/261102/pexels-photo-261102.jpeg?auto=compress&cs=tinysrgb&w=600" },
  { name: "Mumbai", image: "https://images.pexels.com/photos/261101/pexels-photo-261101.jpeg?auto=compress&cs=tinysrgb&w=600" },
  { name: "Goa", image: "https://images.pexels.com/photos/4113884/pexels-photo-4113884.jpeg?auto=compress&cs=tinysrgb&w=600" },
  { name: "Jaipur", image: "https://images.pexels.com/photos/261395/pexels-photo-261395.jpeg?auto=compress&cs=tinysrgb&w=600" },
  { name: "Bengaluru", image: "https://images.pexels.com/photos/1648776/pexels-photo-1648776.jpeg?auto=compress&cs=tinysrgb&w=600" },
  { name: "Udaipur", image: "https://images.pexels.com/photos/314459/pexels-photo-314459.jpeg?auto=compress&cs=tinysrgb&w=600" },
];

export function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("hotels")
      .select("*")
      .eq("is_featured", true)
      .order("rating", { ascending: false })
      .limit(8)
      .then(({ data }) => {
        setFeatured(data || []);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.pexels.com/photos/261101/pexels-photo-261101.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="Hero" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900/80 via-gray-900/60 to-rose-900/50" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
          <div className="max-w-2xl">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Find your perfect stay, <span className="text-rose-400">booked in minutes</span>
            </h1>
            <p className="mt-4 text-lg text-gray-200 max-w-xl">
              From luxury resorts to budget-friendly rooms — discover thousands of hotels across India at the best prices.
            </p>
          </div>
          <div className="mt-8 max-w-5xl">
            <SearchBar variant="hero" />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 bg-white rounded-2xl shadow-lg border border-gray-100 p-4">
          {[
            { icon: Building2, title: "10,000+ Hotels", desc: "Across India" },
            { icon: Wallet, title: "Best Price", desc: "Guaranteed" },
            { icon: ShieldCheck, title: "Secure Booking", desc: "100% safe" },
            { icon: Headphones, title: "24/7 Support", desc: "Always here" },
          ].map((b) => (
            <div key={b.title} className="flex items-center gap-3 p-2">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <b.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{b.title}</p>
                <p className="text-xs text-gray-500">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-16">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Featured hotels</h2>
            <p className="text-gray-500 mt-1">Handpicked top-rated stays</p>
          </div>
          <button onClick={() => navigate("/hotels")} className="text-sm font-semibold text-rose-600 hover:text-rose-700">View all →</button>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-200 overflow-hidden animate-pulse">
                <div className="h-52 bg-gray-200" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-6 bg-gray-200 rounded w-1/3 mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featured.map((h) => (<HotelCard key={h.id} hotel={h} />))}
          </div>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Explore by city</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {CITIES.map((c) => (
            <button key={c.name} onClick={() => navigate(`/hotels?city=${encodeURIComponent(c.name)}`)} className="group relative aspect-[3/4] rounded-2xl overflow-hidden">
              <img src={c.image} alt={c.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="text-white font-semibold text-lg">{c.name}</h3>
                <p className="text-gray-200 text-xs">Explore hotels →</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-20">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-rose-600 to-rose-800 p-10 sm:p-16 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Ready for your next trip?</h2>
          <p className="text-rose-100 mt-3 max-w-xl mx-auto">Join thousands of travelers who book with us every day. Best prices, instant confirmation.</p>
          <button onClick={() => navigate("/hotels")} className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-white text-rose-700 font-semibold rounded-xl hover:bg-rose-50 transition-colors shadow-lg">Browse all hotels →</button>
        </div>
      </section>
    </div>
  );
}

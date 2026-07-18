import { useState } from "react";
import { Search, MapPin, Calendar, Users } from "lucide-react";
import { navigate } from "../lib/router";

export function SearchBar({ initial, variant = "hero" }) {
  const today = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];

  const [city, setCity] = useState(initial?.city || "");
  const [checkIn, setCheckIn] = useState(initial?.checkIn || today);
  const [checkOut, setCheckOut] = useState(initial?.checkOut || tomorrow);
  const [guests, setGuests] = useState(initial?.guests || 2);

  const submit = () => {
    const params = new URLSearchParams({
      city,
      checkIn,
      checkOut,
      guests: String(guests),
    });
    navigate(`/hotels?${params.toString()}`);
  };

  const isHero = variant === "hero";

  return (
    <div
      className={`bg-white rounded-2xl shadow-lg border border-gray-100 ${
        isHero ? "p-3 sm:p-4" : "p-2.5"
      }`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Where are you going?"
            className="w-full pl-9 pr-3 py-2.5 text-sm text-gray-900 bg-gray-50 rounded-xl border border-transparent focus:border-rose-400 focus:bg-white focus:outline-none transition-all"
          />
        </div>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="date"
            value={checkIn}
            min={today}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 text-sm text-gray-900 bg-gray-50 rounded-xl border border-transparent focus:border-rose-400 focus:bg-white focus:outline-none transition-all"
          />
        </div>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="date"
            value={checkOut}
            min={checkIn}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 text-sm text-gray-900 bg-gray-50 rounded-xl border border-transparent focus:border-rose-400 focus:bg-white focus:outline-none transition-all"
          />
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="w-full pl-9 pr-3 py-2.5 text-sm text-gray-900 bg-gray-50 rounded-xl border border-transparent focus:border-rose-400 focus:bg-white focus:outline-none transition-all appearance-none"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Guest" : "Guests"}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={submit}
            className="px-4 sm:px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors shadow-sm whitespace-nowrap"
          >
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">Search</span>
          </button>
        </div>
      </div>
    </div>
  );
}

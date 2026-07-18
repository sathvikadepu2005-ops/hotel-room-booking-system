import { useEffect, useState, useMemo } from "react";
import { SearchBar } from "../components/SearchBar";
import { HotelCard } from "../components/HotelCard";
import { supabase } from "../lib/supabase";
import { useRouter } from "../lib/router";
import { SlidersHorizontal, X } from "lucide-react";

const CATEGORIES = ["All", "5 Star", "4 Star", "3 Star", "Heritage"];
const AMENITY_OPTIONS = [
  "Free WiFi", "Swimming Pool", "Spa", "Gym", "Restaurant", "Bar",
  "Parking", "AC", "Room Service", "Beach Access",
];
const SORTS = [
  { label: "Recommended", value: "rating" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Top Rated", value: "rating_desc" },
];

export function ListingsPage() {
  const route = useRouter();
  const initial = {
    city: route.query.get("city") || "",
    checkIn: route.query.get("checkIn") || "",
    checkOut: route.query.get("checkOut") || "",
    guests: Number(route.query.get("guests") || 0) || undefined,
  };

  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [maxPrice, setMaxPrice] = useState(10000);
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState("rating");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setLoading(true);
    let query = supabase.from("hotels").select("*");
    if (initial.city) query = query.ilike("city", `%${initial.city}%`);
    query.order("rating", { ascending: false }).then(({ data }) => {
      setHotels(data || []);
      setLoading(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.query.toString()]);

  const filtered = useMemo(() => {
    let list = [...hotels];
    if (category !== "All") list = list.filter((h) => h.category === category);
    if (selectedAmenities.length > 0) {
      list = list.filter((h) => selectedAmenities.every((a) => (h.amenities || []).includes(a)));
    }
    list = list.filter((h) => h.price_per_night <= maxPrice && h.rating >= minRating);

    switch (sort) {
      case "price_asc":
        list.sort((a, b) => a.price_per_night - b.price_per_night);
        break;
      case "price_desc":
        list.sort((a, b) => b.price_per_night - a.price_per_night);
        break;
      case "rating_desc":
        list.sort((a, b) => b.rating - a.rating);
        break;
      default:
        list.sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [hotels, category, selectedAmenities, maxPrice, minRating, sort]);

  const toggleAmenity = (a) => {
    setSelectedAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  };

  const clearFilters = () => {
    setCategory("All");
    setSelectedAmenities([]);
    setMaxPrice(10000);
    setMinRating(0);
  };

  const FilterPanel = (
    <div className="space-y-6">
      <div>
        <h4 className="font-semibold text-gray-900 mb-3 text-sm">Category</h4>
        <div className="space-y-2">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCategory(c)} className={`block w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors ${category === c ? "bg-rose-600 text-white font-medium" : "text-gray-700 hover:bg-gray-100"}`}>{c}</button>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-semibold text-gray-900 mb-3 text-sm">Max price: ₹{maxPrice.toLocaleString("en-IN")}</h4>
        <input type="range" min={500} max={10000} step={500} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full accent-rose-600" />
      </div>

      <div>
        <h4 className="font-semibold text-gray-900 mb-3 text-sm">Min rating</h4>
        <div className="flex gap-2">
          {[0, 3, 4, 4.5].map((r) => (
            <button key={r} onClick={() => setMinRating(r)} className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${minRating === r ? "border-rose-600 bg-rose-50 text-rose-700 font-medium" : "border-gray-200 text-gray-700 hover:border-gray-300"}`}>{r === 0 ? "Any" : `${r}+`}</button>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-semibold text-gray-900 mb-3 text-sm">Amenities</h4>
        <div className="space-y-2">
          {AMENITY_OPTIONS.map((a) => (
            <label key={a} className="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
              <input type="checkbox" checked={selectedAmenities.includes(a)} onChange={() => toggleAmenity(a)} className="w-4 h-4 rounded accent-rose-600" />
              {a}
            </label>
          ))}
        </div>
      </div>

      <button onClick={clearFilters} className="w-full px-4 py-2 text-sm font-medium text-rose-600 border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors">Clear all filters</button>
    </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <SearchBar initial={initial} variant="compact" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{initial.city ? `Hotels in ${initial.city}` : "All hotels"}</h1>
            <p className="text-sm text-gray-500 mt-0.5">{loading ? "Searching..." : `${filtered.length} hotels found`}</p>
          </div>
          <div className="flex items-center gap-2">
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-rose-400">
              {SORTS.map((s) => (<option key={s.value} value={s.value}>{s.label}</option>))}
            </select>
            <button onClick={() => setShowFilters(true)} className="lg:hidden flex items-center gap-2 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white">
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </button>
          </div>
        </div>

        <div className="flex gap-6">
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="bg-white rounded-2xl border border-gray-200 p-5 sticky top-20">
              <h3 className="font-bold text-gray-900 mb-4">Filters</h3>
              {FilterPanel}
            </div>
          </aside>

          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-200 overflow-hidden animate-pulse">
                    <div className="h-52 bg-gray-200" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
                <p className="text-gray-500">No hotels match your filters.</p>
                <button onClick={clearFilters} className="mt-3 text-rose-600 font-medium text-sm">Clear filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map((h) => (<HotelCard key={h.id} hotel={h} />))}
              </div>
            )}
          </div>
        </div>
      </div>

      {showFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowFilters(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-80 max-w-[85%] bg-white overflow-y-auto p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900">Filters</h3>
              <button onClick={() => setShowFilters(false)}><X className="w-5 h-5" /></button>
            </div>
            {FilterPanel}
            <button onClick={() => setShowFilters(false)} className="w-full mt-6 px-4 py-2.5 bg-rose-600 text-white font-semibold rounded-lg">Show {filtered.length} results</button>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import { navigate } from "../lib/router";
import { Loader2, Calendar, MapPin, Trash2, CalendarX2 } from "lucide-react";

export function BookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate("/login"); return; }
    supabase
      .from("bookings")
      .select("*, hotel:hotels(*), room:rooms(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setBookings(data || []);
        setLoading(false);
      });
  }, [user, authLoading]);

  const cancelBooking = async (id) => {
    const { error } = await supabase.from("bookings").delete().eq("id", id);
    if (!error) setBookings((prev) => prev.filter((b) => b.id !== id));
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-rose-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">My trips</h1>
      <p className="text-gray-500 mb-6">{bookings.length} {bookings.length === 1 ? "booking" : "bookings"}</p>

      {bookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
          <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
            <CalendarX2 className="w-7 h-7 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-900">No bookings yet</h3>
          <p className="text-sm text-gray-500 mt-1">Start exploring and book your first stay.</p>
          <button onClick={() => navigate("/hotels")} className="mt-4 px-5 py-2.5 bg-rose-600 text-white font-semibold rounded-lg hover:bg-rose-700">Browse hotels</button>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="flex flex-col sm:flex-row">
                <div className="sm:w-48 h-40 sm:h-auto shrink-0 bg-gray-200">
                  <img src={b.hotel?.image_url || ""} alt={b.hotel?.name || ""} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">{b.hotel?.name}</h3>
                      <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5" />{b.hotel?.area ? `${b.hotel.area}, ` : ""}{b.hotel?.city}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2 py-1 rounded">{b.status}</span>
                  </div>

                  <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-rose-500" />{new Date(b.check_in).toLocaleDateString()} → {new Date(b.check_out).toLocaleDateString()}
                    </span>
                    <span>{b.guests} {b.guests === 1 ? "guest" : "guests"}</span>
                    <span className="text-gray-400">·</span>
                    <span>{b.room?.name}</span>
                  </div>

                  <div className="flex items-end justify-between mt-4 pt-3 border-t border-gray-100">
                    <div>
                      <p className="text-xs text-gray-500">Total paid</p>
                      <p className="text-lg font-bold text-gray-900">₹{Number(b.total_amount).toLocaleString("en-IN")}</p>
                    </div>
                    <button onClick={() => cancelBooking(b.id)} className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-rose-600 border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors">
                      <Trash2 className="w-4 h-4" /> Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

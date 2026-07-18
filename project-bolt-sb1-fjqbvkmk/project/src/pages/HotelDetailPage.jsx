import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useRouter, navigate, matchRoute } from "../lib/router";
import { useAuth } from "../context/AuthContext";
import {
  Star, MapPin, Check, Wifi, Car, Waves, Dumbbell, Utensils, Wine,
  Snowflake, Sparkles, ChevronLeft, Users, Calendar, Loader2,
} from "lucide-react";

const amenityIcons = {
  "Free WiFi": Wifi,
  Parking: Car,
  "Swimming Pool": Waves,
  Gym: Dumbbell,
  Restaurant: Utensils,
  Bar: Wine,
  AC: Snowflake,
  "Room Service": Sparkles,
};

function amenityIcon(name) {
  return amenityIcons[name] || Check;
}

export function HotelDetailPage() {
  const route = useRouter();
  const params = matchRoute(route, "/hotel/:id");
  const { user } = useAuth();
  const hotelId = params?.id;

  const [hotel, setHotel] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const today = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const [checkIn, setCheckIn] = useState(route.query.get("checkIn") || today);
  const [checkOut, setCheckOut] = useState(route.query.get("checkOut") || tomorrow);
  const [guests, setGuests] = useState(Number(route.query.get("guests") || 2));
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");

  useEffect(() => {
    if (!hotelId) return;
    setLoading(true);
    Promise.all([
      supabase.from("hotels").select("*").eq("id", hotelId).maybeSingle(),
      supabase.from("rooms").select("*").eq("hotel_id", hotelId),
      supabase.from("reviews").select("*").eq("hotel_id", hotelId).order("created_at", { ascending: false }),
    ]).then(([h, r, rv]) => {
      setHotel(h.data);
      setRooms(r.data || []);
      setReviews(rv.data || []);
      setLoading(false);
    });
  }, [hotelId]);

  useEffect(() => {
    if (user) setGuestName(user.email || "");
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-rose-600 animate-spin" />
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500">Hotel not found.</p>
        <button onClick={() => navigate("/hotels")} className="mt-3 text-rose-600 font-medium">Browse hotels</button>
      </div>
    );
  }

  const gallery = hotel.images && hotel.images.length > 0 ? hotel.images : [hotel.image_url || ""];
  const nights = Math.max(1, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000));

  const handleBook = async () => {
    setBookingError(null);
    if (!user) { navigate("/login"); return; }
    if (!selectedRoom) { setBookingError("Please select a room."); return; }
    if (!guestName.trim() || !guestPhone.trim()) { setBookingError("Please fill in guest name and phone."); return; }
    setBooking(true);
    const total = selectedRoom.price_per_night * nights;
    const { error } = await supabase.from("bookings").insert({
      hotel_id: hotel.id,
      room_id: selectedRoom.id,
      check_in: checkIn,
      check_out: checkOut,
      guests,
      total_amount: total,
      status: "confirmed",
      guest_name: guestName,
      guest_email: user.email,
      guest_phone: guestPhone,
    });
    setBooking(false);
    if (error) {
      setBookingError(error.message);
    } else {
      setBookingSuccess(true);
      setSelectedRoom(null);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <button onClick={() => navigate("/hotels")} className="flex items-center gap-1 text-sm text-gray-600 hover:text-rose-600 mb-4">
          <ChevronLeft className="w-4 h-4" /> Back to listings
        </button>

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-rose-700 bg-rose-100 px-2 py-0.5 rounded">{hotel.category}</span>
              {hotel.is_featured && <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">Featured</span>}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1.5">{hotel.name}</h1>
            <div className="flex items-center gap-3 mt-2 text-sm text-gray-600">
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{hotel.area ? `${hotel.area}, ` : ""}{hotel.city}</span>
              <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-emerald-500 text-emerald-500" />{hotel.rating} ({hotel.review_count} reviews)</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 mb-6">
          <div className="lg:col-span-3 rounded-2xl overflow-hidden h-64 sm:h-96 bg-gray-200">
            <img src={gallery[activeImage]} alt={hotel.name} className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-3 lg:grid-cols-1 gap-3">
            {gallery.slice(0, 4).map((img, i) => (
              <button key={i} onClick={() => setActiveImage(i)} className={`rounded-xl overflow-hidden h-20 lg:h-24 bg-gray-200 border-2 transition-colors ${activeImage === i ? "border-rose-600" : "border-transparent"}`}>
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <h2 className="font-bold text-gray-900 mb-3">Amenities</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {(hotel.amenities || []).map((a) => {
                  const Icon = amenityIcon(a);
                  return (
                    <div key={a} className="flex items-center gap-2 text-sm text-gray-700">
                      <Icon className="w-4 h-4 text-rose-600" />{a}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <h2 className="font-bold text-gray-900 mb-2">About this hotel</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{hotel.description || "No description available."}</p>
            </div>

            <div>
              <h2 className="font-bold text-gray-900 mb-3">Available rooms</h2>
              <div className="space-y-3">
                {rooms.length === 0 && <p className="text-sm text-gray-500">No rooms listed.</p>}
                {rooms.map((room) => (
                  <div key={room.id} className={`bg-white rounded-2xl border p-4 transition-all ${selectedRoom?.id === room.id ? "border-rose-600 ring-1 ring-rose-600" : "border-gray-200"}`}>
                    <div className="flex flex-col sm:flex-row gap-4">
                      <div className="sm:w-40 h-32 rounded-xl overflow-hidden bg-gray-200 shrink-0">
                        <img src={room.image_url || hotel.image_url || ""} alt={room.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{room.name}</h3>
                        <p className="text-sm text-gray-500 mt-0.5">{room.description}</p>
                        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-gray-600">
                          <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {room.capacity} guests</span>
                          {(room.amenities || []).slice(0, 3).map((a) => (<span key={a} className="bg-gray-100 px-2 py-0.5 rounded">{a}</span>))}
                        </div>
                      </div>
                      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
                        <div className="text-right">
                          <p className="text-lg font-bold text-gray-900">₹{room.price_per_night.toLocaleString("en-IN")}</p>
                          <p className="text-xs text-gray-500">per night</p>
                        </div>
                        <button onClick={() => setSelectedRoom(room)} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${selectedRoom?.id === room.id ? "bg-rose-600 text-white" : "bg-rose-50 text-rose-700 hover:bg-rose-100"}`}>
                          {selectedRoom?.id === room.id ? "Selected" : "Select"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <h2 className="font-bold text-gray-900 mb-3">Reviews ({reviews.length})</h2>
              {reviews.length === 0 ? (
                <p className="text-sm text-gray-500">No reviews yet. Be the first to review!</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((r) => (
                    <div key={r.id} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="flex">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? "fill-emerald-500 text-emerald-500" : "text-gray-300"}`} />
                          ))}
                        </div>
                        <span className="text-xs text-gray-400">{new Date(r.created_at).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-gray-700">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-200 p-5 sticky top-20">
              {bookingSuccess ? (
                <div className="text-center py-6">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                    <Check className="w-7 h-7" />
                  </div>
                  <h3 className="font-bold text-gray-900">Booking confirmed!</h3>
                  <p className="text-sm text-gray-500 mt-1">Check your trips page for details.</p>
                  <button onClick={() => navigate("/bookings")} className="mt-4 w-full px-4 py-2.5 bg-rose-600 text-white font-semibold rounded-lg hover:bg-rose-700">View my trips</button>
                </div>
              ) : (
                <>
                  <div className="flex items-end gap-2 mb-4">
                    <span className="text-2xl font-bold text-gray-900">₹{(selectedRoom?.price_per_night || hotel.price_per_night).toLocaleString("en-IN")}</span>
                    <span className="text-sm text-gray-500 mb-1">/ night</span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-medium text-gray-500 flex items-center gap-1 mb-1"><Calendar className="w-3.5 h-3.5" /> Check-in</label>
                      <input type="date" value={checkIn} min={today} onChange={(e) => setCheckIn(e.target.value)} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-rose-400" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 flex items-center gap-1 mb-1"><Calendar className="w-3.5 h-3.5" /> Check-out</label>
                      <input type="date" value={checkOut} min={checkIn} onChange={(e) => setCheckOut(e.target.value)} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-rose-400" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 mb-1 block">Guests</label>
                      <select value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-rose-400">
                        {[1, 2, 3, 4, 5, 6].map((n) => (<option key={n} value={n}>{n} {n === 1 ? "Guest" : "Guests"}</option>))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 mb-1 block">Guest name</label>
                      <input type="text" value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Full name" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-rose-400" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 mb-1 block">Phone</label>
                      <input type="tel" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} placeholder="Mobile number" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-rose-400" />
                    </div>
                  </div>

                  <div className="border-t border-gray-100 mt-4 pt-4 space-y-2">
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>₹{(selectedRoom?.price_per_night || hotel.price_per_night).toLocaleString("en-IN")} × {nights} nights</span>
                      <span>₹{((selectedRoom?.price_per_night || hotel.price_per_night) * nights).toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600"><span>Taxes & fees</span><span>₹0</span></div>
                    <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-100">
                      <span>Total</span>
                      <span>₹{((selectedRoom?.price_per_night || hotel.price_per_night) * nights).toLocaleString("en-IN")}</span>
                    </div>
                  </div>

                  {bookingError && <p className="mt-3 text-sm text-rose-600 bg-rose-50 px-3 py-2 rounded-lg">{bookingError}</p>}

                  <button onClick={handleBook} disabled={booking} className="mt-4 w-full px-4 py-3 bg-rose-600 text-white font-semibold rounded-xl hover:bg-rose-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                    {booking ? (<><Loader2 className="w-4 h-4 animate-spin" /> Booking...</>) : !user ? "Sign in to book" : "Book now"}
                  </button>
                  <p className="text-xs text-gray-400 text-center mt-2">Free cancellation up to 24h before check-in</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

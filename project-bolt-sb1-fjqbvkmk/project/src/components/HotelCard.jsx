import { Star, MapPin, Users } from "lucide-react";
import { navigate } from "../lib/router";

export function HotelCard({ hotel }) {
  const discount = hotel.original_price
    ? Math.round(((hotel.original_price - hotel.price_per_night) / hotel.original_price) * 100)
    : 0;

  return (
    <button
      onClick={() => navigate(`/hotel/${hotel.id}`)}
      className="group text-left bg-white rounded-2xl overflow-hidden border border-gray-200 hover:shadow-xl hover:border-gray-300 transition-all duration-300"
    >
      <div className="relative h-52 overflow-hidden bg-gray-100">
        <img
          src={hotel.image_url || "https://images.pexels.com/photos/1080721/pexels-photo-1080721.jpeg?auto=compress&cs=tinysrgb&w=800"}
          alt={hotel.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {discount > 0 && (
          <div className="absolute top-3 left-3 bg-rose-600 text-white text-xs font-bold px-2.5 py-1 rounded-md shadow">
            {discount}% OFF
          </div>
        )}
        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur px-2 py-1 rounded-md flex items-center gap-1 shadow-sm">
          <Star className="w-3.5 h-3.5 fill-emerald-500 text-emerald-500" />
          <span className="text-xs font-bold text-gray-900">{hotel.rating}</span>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900 group-hover:text-rose-600 transition-colors line-clamp-1">
            {hotel.name}
          </h3>
          <span className="text-xs font-medium text-gray-500 shrink-0">
            {hotel.category}
          </span>
        </div>
        <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
          <MapPin className="w-3.5 h-3.5" />
          <span className="truncate">
            {hotel.area ? `${hotel.area}, ` : ""}{hotel.city}
          </span>
        </div>

        <div className="flex flex-wrap gap-1 mt-3">
          {(hotel.amenities || []).slice(0, 3).map((a) => (
            <span
              key={a}
              className="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded"
            >
              {a}
            </span>
          ))}
          {(hotel.amenities || []).length > 3 && (
            <span className="text-[11px] text-gray-400 px-1">
              +{(hotel.amenities || []).length - 3} more
            </span>
          )}
        </div>

        <div className="flex items-end justify-between mt-4 pt-3 border-t border-gray-100">
          <div>
            {hotel.original_price && (
              <span className="text-xs text-gray-400 line-through mr-1.5">
                ₹{hotel.original_price.toLocaleString("en-IN")}
              </span>
            )}
            <span className="text-lg font-bold text-gray-900">
              ₹{hotel.price_per_night.toLocaleString("en-IN")}
            </span>
            <span className="text-xs text-gray-500"> /night</span>
          </div>
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <Users className="w-3.5 h-3.5" /> {hotel.review_count} reviews
          </span>
        </div>
      </div>
    </button>
  );
}

/*
# Hotel Booking System Schema (OYO-style)

## Overview
Creates the full data model for a hotel booking platform: hotels, rooms, bookings,
and reviews. Hotels and rooms are public (anyone can browse). Bookings and reviews
are owner-scoped to the authenticated user who created them.

## New Tables
1. `hotels` - hotel listings with name, location, price, rating, amenities, images.
   - id (uuid pk), name, description, city, area, address, latitude, longitude,
     category, price_per_night, original_price, rating, review_count, image_url,
     images (text[]), amenities (text[]), is_featured, created_at
2. `rooms` - room types belonging to a hotel.
   - id (uuid pk), hotel_id (fk -> hotels), name, description, capacity,
     price_per_night, image_url, amenities (text[]), available, created_at
3. `bookings` - a user's reservation of a room for a date range.
   - id (uuid pk), user_id (uuid default auth.uid()), hotel_id (fk), room_id (fk),
     check_in (date), check_out (date), guests (int), total_amount (numeric),
     status (text), guest_name, guest_email, guest_phone, created_at
4. `reviews` - user reviews of hotels.
   - id (uuid pk), hotel_id (fk), user_id (uuid default auth.uid()),
     rating (int 1-5), comment, created_at

## Security (RLS)
- `hotels`: public read (anon + authenticated), no writes from client.
- `rooms`: public read, no client writes.
- `bookings`: owner-scoped CRUD (auth.uid() = user_id).
- `reviews`: public read (anyone can see reviews), owner-scoped insert/update/delete.

## Notes
- user_id columns default to auth.uid() so client inserts omitting user_id succeed.
- No destructive operations; idempotent via IF NOT EXISTS.
*/

CREATE TABLE IF NOT EXISTS hotels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  city text NOT NULL,
  area text,
  address text,
  latitude numeric(9,6),
  longitude numeric(9,6),
  category text,
  price_per_night numeric(10,2) NOT NULL DEFAULT 0,
  original_price numeric(10,2),
  rating numeric(3,1) DEFAULT 0,
  review_count integer DEFAULT 0,
  image_url text,
  images text[],
  amenities text[],
  is_featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS hotels_city_idx ON hotels(city);
CREATE INDEX IF NOT EXISTS hotels_category_idx ON hotels(category);
CREATE INDEX IF NOT EXISTS hotels_featured_idx ON hotels(is_featured);

CREATE TABLE IF NOT EXISTS rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id uuid NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  capacity integer NOT NULL DEFAULT 2,
  price_per_night numeric(10,2) NOT NULL DEFAULT 0,
  image_url text,
  amenities text[],
  available boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS rooms_hotel_id_idx ON rooms(hotel_id);

CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  hotel_id uuid NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  check_in date NOT NULL,
  check_out date NOT NULL,
  guests integer NOT NULL DEFAULT 1,
  total_amount numeric(12,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'confirmed',
  guest_name text,
  guest_email text,
  guest_phone text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS bookings_user_id_idx ON bookings(user_id);
CREATE INDEX IF NOT EXISTS bookings_hotel_id_idx ON bookings(hotel_id);
CREATE INDEX IF NOT EXISTS bookings_room_id_idx ON bookings(room_id);

CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id uuid NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS reviews_hotel_id_idx ON reviews(hotel_id);
CREATE INDEX IF NOT EXISTS reviews_user_id_idx ON reviews(user_id);

ALTER TABLE hotels ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- hotels: public read, no client writes
DROP POLICY IF EXISTS "public_read_hotels" ON hotels;
CREATE POLICY "public_read_hotels" ON hotels FOR SELECT
  TO anon, authenticated USING (true);

-- rooms: public read, no client writes
DROP POLICY IF EXISTS "public_read_rooms" ON rooms;
CREATE POLICY "public_read_rooms" ON rooms FOR SELECT
  TO anon, authenticated USING (true);

-- bookings: owner-scoped CRUD
DROP POLICY IF EXISTS "select_own_bookings" ON bookings;
CREATE POLICY "select_own_bookings" ON bookings FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_bookings" ON bookings;
CREATE POLICY "insert_own_bookings" ON bookings FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_bookings" ON bookings;
CREATE POLICY "update_own_bookings" ON bookings FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_bookings" ON bookings;
CREATE POLICY "delete_own_bookings" ON bookings FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- reviews: public read, owner-scoped writes
DROP POLICY IF EXISTS "public_read_reviews" ON reviews;
CREATE POLICY "public_read_reviews" ON reviews FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_reviews" ON reviews;
CREATE POLICY "insert_own_reviews" ON reviews FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_reviews" ON reviews;
CREATE POLICY "update_own_reviews" ON reviews FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_reviews" ON reviews;
CREATE POLICY "delete_own_reviews" ON reviews FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

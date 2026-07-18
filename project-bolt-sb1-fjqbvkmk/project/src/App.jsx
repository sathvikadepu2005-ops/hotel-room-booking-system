import { AuthProvider } from "./context/AuthContext";
import { Header, Footer } from "./components/Layout";
import { useRouter, matchRoute } from "./lib/router";
import { HomePage } from "./pages/HomePage";
import { ListingsPage } from "./pages/ListingsPage";
import { HotelDetailPage } from "./pages/HotelDetailPage";
import { AuthPage } from "./pages/AuthPage";
import { BookingsPage } from "./pages/BookingsPage";

function Routes() {
  const route = useRouter();

  if (route.path === "/" || route.path === "") return <HomePage />;
  if (route.path === "/hotels") return <ListingsPage />;
  if (matchRoute(route, "/hotel/:id")) return <HotelDetailPage />;
  if (route.path === "/login") return <AuthPage mode="login" />;
  if (route.path === "/signup") return <AuthPage mode="signup" />;
  if (route.path === "/bookings") return <BookingsPage />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <h1 className="text-3xl font-bold text-gray-900">Page not found</h1>
      <p className="text-gray-500 mt-2">The page you're looking for doesn't exist.</p>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <main className="flex-1">
          <Routes />
        </main>
        <Footer />
      </div>
    </AuthProvider>
  );
}

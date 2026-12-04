import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { PawPrint } from "lucide-react";
import { supabase } from "../lib/supabase";

export default function NavBar() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const links = [
    ["/animals", "Animals"],
    ["/volunteer-opportunities", "Volunteer"],
    ["/contact", "Contact"],
    ...(signedIn
      ? [["/favorites", "Favorites"], ["/my-applications", "Applications"], ["/dashboard", "My Account"]]
      : [["/login", "Log in"], ["/register", "Sign up"]]),
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-stone-200/70 bg-white/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/animals" className="flex items-center gap-2 text-xl font-extrabold text-emerald-900">
          <span className="rounded-full bg-amber-100 p-2 text-amber-700">
            <PawPrint size={20} />
          </span>
          Paw Place
        </Link>

        <div className="flex flex-wrap gap-1 text-sm">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 ${isActive ? "bg-emerald-50 font-semibold text-emerald-900" : "text-stone-600 hover:bg-stone-100"}`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}

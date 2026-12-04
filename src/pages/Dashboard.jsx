// Author: Tia Ward
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import {
  PawPrint,
  Heart,
  ClipboardList,
  UserRound,
  LogOut,
  Settings,
  ArrowRight,
} from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [applicationsCount, setApplicationsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          navigate("/login");
          return;
        }

        const { data: profileData, error: profileError } =
          await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();

        if (profileError) throw profileError;

        setProfile(profileData);

        const { count: favorites, error: favoritesError } =
          await supabase
            .from("favorites")
            .select("*", { count: "exact", head: true })
            .eq("user_id", user.id);

        if (favoritesError) throw favoritesError;

        const { count: applications, error: applicationsError } =
          await supabase
            .from("adoption_applications")
            .select("*", { count: "exact", head: true })
            .eq("user_id", user.id);

        if (applicationsError) throw applicationsError;

        setFavoritesCount(favorites || 0);
        setApplicationsCount(applications || 0);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [navigate]);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    navigate("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7f6f1]">
        Loading your account...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7f6f1]">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f6f1] p-6 md:p-10">

      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-800 p-3 text-white">
              <PawPrint size={27} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-stone-800">
                A Place for Every Paw
              </h1>

              <p className="text-sm text-stone-500">
                Your account dashboard
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-5 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50"
          >
            <LogOut size={18} />
            Log out
          </button>

        </div>

        {/* Welcome */}
        <section className="rounded-3xl bg-emerald-900 p-8 text-white shadow-lg">

          <p className="text-sm font-medium text-emerald-100">
            Welcome back!
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            Hello, {profile.first_name}!
          </h2>

          <p className="mt-3 max-w-xl text-emerald-100">
            Thank you for being part of our animal-loving
            community. Your next best friend could be waiting
            for you!
          </p>

        </section>

        {/* Statistics */}
        <section className="mt-8 grid gap-5 sm:grid-cols-2">

          <div className="rounded-2xl bg-white p-6 shadow-sm">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-stone-500">
                  Favorite Animals
                </p>

                <h3 className="mt-2 text-3xl font-bold text-stone-800">
                  {favoritesCount}
                </h3>
              </div>

              <Heart size={30} className="text-emerald-800" />

            </div>

            <Link
              to="/favorites"
              className="mt-5 flex items-center gap-2 text-sm font-semibold text-emerald-800"
            >
              View favorites <ArrowRight size={16} />
            </Link>

          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-stone-500">
                  Adoption Applications
                </p>

                <h3 className="mt-2 text-3xl font-bold text-stone-800">
                  {applicationsCount}
                </h3>
              </div>

              <ClipboardList size={30} className="text-emerald-800" />

            </div>

            <Link
              to="/my-applications"
              className="mt-5 flex items-center gap-2 text-sm font-semibold text-emerald-800"
            >
              Track applications <ArrowRight size={16} />
            </Link>

          </div>

        </section>

        {/* Account information */}
        <section className="mt-8 rounded-2xl bg-white p-7 shadow-sm">

          <div className="flex items-center justify-between gap-3">

            <h3 className="text-xl font-bold text-stone-800">
              Account Information
            </h3>

            <Settings className="text-emerald-800" />

          </div>

          <div className="mt-6 space-y-4">

            <div>
              <p className="text-sm text-stone-400">Full Name</p>
              <p className="font-medium text-stone-800">
                {profile.first_name} {profile.last_name}
              </p>
            </div>

            <div>
              <p className="text-sm text-stone-400">Email Address</p>
              <p className="font-medium text-stone-800">
                {profile.email}
              </p>
            </div>

          </div>

          <Link
            to="/profile"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900"
          >
            <UserRound size={18} />
            Manage Profile
          </Link>

        </section>

      </div>
    </main>
  );
}

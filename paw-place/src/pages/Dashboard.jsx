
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
  Search,
} from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [applicationsCount, setApplicationsCount] = useState(0);

  const [animals, setAnimals] = useState([]);
  const [animalSearch, setAnimalSearch] = useState("");
  const [speciesFilter, setSpeciesFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [animalLoading, setAnimalLoading] = useState(true);

  const [error, setError] = useState("");
  const [animalError, setAnimalError] = useState("");

  // Load dashboard information
  useEffect(() => {
    let mounted = true;

    async function loadDashboard() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          navigate("/login", { replace: true });
          return;
        }

        // Load user profile
        const { data: profileData, error: profileError } =
          await supabase
            .from("profiles")
            .select("id, first_name, last_name, email")
            .eq("id", user.id)
            .maybeSingle();

        if (profileError) throw profileError;

        if (!profileData) {
          throw new Error("Your profile could not be found.");
        }

        // Load favorites count
        const { count: favorites, error: favoritesError } =
          await supabase
            .from("favorites")
            .select("*", {
              count: "exact",
              head: true,
            })
            .eq("user_id", user.id);

        if (favoritesError) throw favoritesError;

        // Load adoption application count
        const {
          count: applications,
          error: applicationsError,
        } = await supabase
          .from("adoption_applications")
          .select("*", {
            count: "exact",
            head: true,
          })
          .eq("user_id", user.id);

        if (applicationsError) throw applicationsError;

        if (mounted) {
          setProfile(profileData);
          setFavoritesCount(favorites ?? 0);
          setApplicationsCount(applications ?? 0);
        }
      } catch (err) {
        if (mounted) {
          setError(err.message);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      mounted = false;
    };
  }, [navigate]);

  // Load available animals
  useEffect(() => {
    let mounted = true;

    async function loadAnimals() {
      try {
        const { data, error } = await supabase
          .from("animals")
          .select(`
            id,
            name,
            species,
            breed,
            age,
            gender,
            size,
            color,
            description,
            image_url,
            adoption_status
          `)
          .eq("adoption_status", "Available")
          .order("name");

        if (error) throw error;

        if (mounted) {
          setAnimals(data || []);
        }
      } catch (err) {
        if (mounted) {
          setAnimalError(err.message);
        }
      } finally {
        if (mounted) {
          setAnimalLoading(false);
        }
      }
    }

    loadAnimals();

    return () => {
      mounted = false;
    };
  }, []);

  // Search and filter animals
  const filteredAnimals = animals.filter((animal) => {
    const search = animalSearch.toLowerCase().trim();

    const matchesSearch =
      animal.name?.toLowerCase().includes(search) ||
      animal.breed?.toLowerCase().includes(search) ||
      animal.species?.toLowerCase().includes(search);

    const matchesSpecies =
      speciesFilter === "All" ||
      animal.species?.toLowerCase() === speciesFilter.toLowerCase();

    return matchesSearch && matchesSpecies;
  });

  // Log out
  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
      return;
    }

    navigate("/login", { replace: true });
  }

  // Dashboard loading
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fbf8f3]">
        <p className="text-stone-600">
          Loading your account...
        </p>
      </div>
    );
  }

  // Dashboard error
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fbf8f3] p-6">
        <div className="rounded-2xl bg-white p-8 shadow-sm max-w-lg w-full">
          <h2 className="text-xl font-bold text-red-700">
            Unable to load dashboard
          </h2>

          <p className="mt-3 text-stone-600">
            {error}
          </p>

          <button
            onClick={() => navigate("/login")}
            className="mt-6 rounded-xl bg-emerald-800 px-5 py-3 text-white"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <main className="min-h-screen bg-[#fbf8f3] p-6 md:p-10">

      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-800 p-3 text-white">
              <PawPrint size={27} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-stone-800">
                Paw Place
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
        <section className="rounded-3xl bg-gradient-to-br from-emerald-900 to-emerald-700 p-8 text-white shadow-lg">
          <p className="text-sm font-medium text-emerald-100">
            Welcome back!
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            Hello, {profile.first_name || "Friend"}!
          </h2>

          <p className="mt-3 max-w-xl text-emerald-100">
            Thank you for being part of our animal-loving
            community. Your next best friend could be waiting
            for you!
          </p>

          <Link
            to="/animals"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold !text-emerald-900 transition hover:bg-emerald-50"
          >
            <PawPrint size={20} />
            Browse Animals
            <ArrowRight size={18} />
          </Link>

          <Link
            to="/volunteer-opportunities"
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white px-6 py-3 font-semibold !text-white transition hover:bg-emerald-800"
          >
            <PawPrint size={20} />
            Explore Volunteer Opportunities
            <ArrowRight size={18} />
          </Link>
        
          <Link
            to="/volunteer-registration"
            className="mt-3 inline-flex items-center gap-2 rounded-xl border border-white px-6 py-3 font-semibold text-white transition hover:bg-emerald-800"
          >
            <Heart size={20} />
            Become a Volunteer
            <ArrowRight size={18} />
          </Link>

        </section>

        {/* Animal Listing */}
        <section className="mt-10">

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-stone-800">
              Meet Your New Best Friend
            </h2>

            <p className="mt-2 text-stone-500">
              Find an animal waiting for a loving home.
            </p>
          </div>

          {/* Search and Filter */}
          <div className="mb-6 grid gap-4 sm:grid-cols-2">

            <div className="relative">
              <Search
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
              />

              <input
                type="text"
                placeholder="Search by name, breed, or species..."
                value={animalSearch}
                onChange={(e) => setAnimalSearch(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-white py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <select
              value={speciesFilter}
              onChange={(e) => setSpeciesFilter(e.target.value)}
              className="rounded-xl border border-stone-200 bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="All">All Animals</option>
              <option value="Dog">Dogs</option>
              <option value="Cat">Cats</option>
              <option value="Other">Other</option>
            </select>

          </div>

          {/* Animal Results */}
          {animalLoading ? (

            <p className="py-8 text-center text-stone-500">
              Loading animals...
            </p>

          ) : animalError ? (

            <p className="rounded-xl bg-white p-6 text-center text-red-600">
              Unable to load animals: {animalError}
            </p>

          ) : filteredAnimals.length === 0 ? (

            <div className="rounded-xl bg-white p-8 text-center">
              <PawPrint
                size={40}
                className="mx-auto mb-3 text-stone-300"
              />

              <p className="text-stone-600">
                No animals found.
              </p>
            </div>

          ) : (

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

              {filteredAnimals.map((animal) => (

                <article
                  key={animal.id}
                  className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-md"
                >

                  {animal.image_url ? (

                    <img
                      src={animal.image_url}
                      alt={animal.name}
                      className="h-52 w-full object-cover"
                    />

                  ) : (

                    <div className="flex h-52 items-center justify-center bg-emerald-50">
                      <PawPrint
                        size={48}
                        className="text-emerald-800"
                      />
                    </div>

                  )}

                  <div className="p-5">

                    <div className="flex items-center justify-between gap-2">

                      <h3 className="text-xl font-bold text-stone-800">
                        {animal.name}
                      </h3>

                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                        {animal.adoption_status}
                      </span>

                    </div>

                    <p className="mt-2 text-sm text-stone-500">
                      {animal.species} • {animal.breed || "Mixed breed"}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-stone-600">

                      <span className="rounded-lg bg-stone-100 px-3 py-2">
                        {animal.age ?? "Unknown"} years
                      </span>

                      <span className="rounded-lg bg-stone-100 px-3 py-2">
                        {animal.gender || "Unknown"}
                      </span>

                      <span className="rounded-lg bg-stone-100 px-3 py-2">
                        {animal.size || "Unknown"}
                      </span>

                    </div>

                    <p className="mt-4 line-clamp-3 text-sm text-stone-600">
                      {animal.description || "No description available."}
                    </p>

                    <Link
                      to={`/animals/${animal.id}`}
                      className="mt-5 block rounded-xl bg-emerald-800 px-4 py-3 text-center font-semibold text-white hover:bg-emerald-900"
                    >
                      View Animal
                    </Link>

                  </div>

                </article>

              ))}

            </div>

          )}

        </section>

        {/* Statistics */}
        <section className="mt-10 grid gap-5 sm:grid-cols-2">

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

        {/* Account Information */}
        <section className="mt-8 rounded-2xl bg-white p-7 shadow-sm">

          <div className="flex items-center justify-between gap-3">

            <h3 className="text-xl font-bold text-stone-800">
              Account Information
            </h3>

            <Settings className="text-emerald-800" />

          </div>

          <div className="mt-6 space-y-4">

            <div>
              <p className="text-sm text-stone-400">
                Full Name
              </p>

              <p className="font-medium text-stone-800">
                {profile.first_name} {profile.last_name}
              </p>
            </div>

            <div>
              <p className="text-sm text-stone-400">
                Email Address
              </p>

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
// Author: Tia Ward
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, PawPrint, ArrowLeft } from "lucide-react";
import { supabase } from "../lib/supabase";
import AnimalCard from "../components/AnimalCard";

export default function Favorites() {
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchFavorites() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          window.location.href = "/login";
          return;
        }

        const { data, error } = await supabase
          .from("favorites")
          .select(`
            animal_id,
            animals (*)
          `)
          .eq("user_id", user.id);

        if (error) throw error;

        const favoriteAnimals = (data || [])
          .map((favorite) => favorite.animals)
          .filter(Boolean);

        setAnimals(favoriteAnimals);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchFavorites();
  }, []);

  return (
    <main className="min-h-screen bg-[#f7f6f1] p-6 md:p-10">
      <div className="mx-auto max-w-6xl">

        <Link
          to="/dashboard"
          className="mb-6 inline-flex items-center gap-2 font-semibold text-emerald-800"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        {/* Header */}
        <section className="rounded-3xl bg-emerald-900 p-8 text-white md:p-12">
          <div className="flex items-center gap-3">
            <Heart size={32} className="fill-white" />

            <h1 className="text-3xl font-bold">
              My Favorite Animals
            </h1>
          </div>

          <p className="mt-4 text-emerald-100">
            Keep track of the animals you've fallen in love with.
          </p>
        </section>

        {/* Results */}
        {loading ? (
          <p className="py-16 text-center text-stone-600">
            Loading your favorites...
          </p>
        ) : error ? (
          <p className="py-16 text-center text-red-600">
            {error}
          </p>
        ) : animals.length === 0 ? (
          <div className="py-16 text-center">
            <PawPrint
              size={55}
              className="mx-auto text-stone-300"
            />

            <h2 className="mt-5 text-2xl font-bold text-stone-800">
              No favorites yet!
            </h2>

            <p className="mt-3 text-stone-500">
              Browse our available animals and click the heart
              to save your favorites.
            </p>

            <Link
              to="/animals"
              className="mt-6 inline-flex rounded-xl bg-emerald-800 px-6 py-3 font-semibold text-white hover:bg-emerald-900"
            >
              Browse Animals
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-5 mt-8 flex items-center justify-between">
              <h2 className="text-xl font-bold text-stone-800">
                Saved Animals
              </h2>

              <span className="text-sm text-stone-500">
                {animals.length} favorites
              </span>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {animals.map((animal) => (
                <AnimalCard
                  key={animal.id}
                  animal={animal}
                />
              ))}
            </div>
          </>
        )}

      </div>
    </main>
  );
}
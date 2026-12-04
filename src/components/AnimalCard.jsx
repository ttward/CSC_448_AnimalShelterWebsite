// Author: Tia Ward
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, PawPrint } from "lucide-react";
import { supabase } from "../lib/supabase";

export default function AnimalCard({ animal }) {
  const navigate = useNavigate();

  const [isFavorite, setIsFavorite] = useState(false);
  const [savingFavorite, setSavingFavorite] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function checkFavorite() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;
        if (!user) return;

        const { data, error } = await supabase
          .from("favorites")
          .select("id")
          .eq("user_id", user.id)
          .eq("animal_id", animal.id)
          .maybeSingle();

        if (error) throw error;

        if (mounted) {
          setIsFavorite(Boolean(data));
        }
      } catch (error) {
        console.error("Favorite check:", error.message);
      }
    }

    checkFavorite();

    return () => {
      mounted = false;
    };
  }, [animal.id]);

  async function handleFavorite() {
    if (savingFavorite) return;

    setSavingFavorite(true);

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

      if (isFavorite) {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("user_id", user.id)
          .eq("animal_id", animal.id);

        if (error) throw error;

        setIsFavorite(false);
      } else {
        const { error } = await supabase
          .from("favorites")
          .insert({
            user_id: user.id,
            animal_id: animal.id,
          });

        if (error) throw error;

        setIsFavorite(true);
      }
    } catch (error) {
      console.error("Favorite error:", error);
      alert(error.message);
    } finally {
      setSavingFavorite(false);
    }
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">

      <div className="relative aspect-[4/3] bg-amber-50">
        {animal.image_url ? (
          <img
            src={animal.image_url}
            alt={animal.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-stone-400">
            <PawPrint size={48} />
          </div>
        )}

        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-stone-800 shadow">
          {animal.adoption_status || "Unknown"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">

        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-stone-800">
            {animal.name}
          </h2>

          <button
            type="button"
            onClick={handleFavorite}
            disabled={savingFavorite}
            aria-label={isFavorite ? "Remove favorite" : "Add favorite"}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-white shadow-sm hover:bg-red-50 disabled:opacity-50"
          >
            <Heart
              size={26}
              fill={isFavorite ? "#ef4444" : "none"}
              color={isFavorite ? "#ef4444" : "#57534e"}
            />
          </button>
        </div>

        <p className="mt-1 text-sm text-stone-500">
          {animal.species || "Animal"} · {animal.breed || "Unknown breed"}
        </p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs text-stone-600">
          <span className="rounded-full bg-stone-100 px-3 py-2">
            {animal.age ?? "Unknown"} {animal.age === 1 ? "year" : "years"}
          </span>

          <span className="rounded-full bg-stone-100 px-3 py-2">
            {animal.gender || "Unknown"}
          </span>

          <span className="rounded-full bg-stone-100 px-3 py-2">
            {animal.size || "Unknown"}
          </span>
        </div>

        <p className="mb-5 mt-4 line-clamp-2 text-sm text-stone-600">
          {animal.description || "No description available."}
        </p>

        <Link
          to={`/animals/${animal.id}`}
          className="mt-auto flex w-full items-center justify-center rounded-full bg-emerald-800 px-4 py-3 font-semibold text-white hover:bg-emerald-900"
        >
          View Profile
        </Link>

      </div>
    </div>
  );
}

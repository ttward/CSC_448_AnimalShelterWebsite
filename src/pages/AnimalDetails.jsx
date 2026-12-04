//Author: Tia Ward
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { ArrowLeft, PawPrint } from "lucide-react";

export default function AnimalDetails() {
  const { id } = useParams();

  const [animal, setAnimal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchAnimal() {
      try {
        const { data, error } = await supabase
          .from("animals")
          .select("*")
          .eq("id", id)
          .single();

        if (error) throw error;

        setAnimal(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchAnimal();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fbf8f3]">
        Loading animal profile...
      </div>
    );
  }

  if (error || !animal) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#fbf8f3] p-6">
        <p className="text-red-600">
          {error || "Animal not found."}
        </p>

        <Link to="/animals" className="mt-4 text-emerald-800">
          Back to Animals
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#fbf8f3] p-6 md:p-10">
      <div className="mx-auto max-w-4xl">

        <Link
          to="/animals"
          className="mb-6 inline-flex items-center gap-2 font-semibold text-emerald-800"
        >
          <ArrowLeft size={18} />
          Back to Animals
        </Link>

        <div className="overflow-hidden rounded-3xl bg-white shadow-sm">

          {animal.image_url ? (
            <img
              src={animal.image_url}
              alt={animal.name}
              className="h-80 w-full object-cover md:h-96"
            />
          ) : (
            <div className="flex h-80 items-center justify-center bg-stone-100">
              <PawPrint size={64} className="text-stone-400" />
            </div>
          )}

          <div className="p-8">
            <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-800">
              {animal.adoption_status}
            </span>

            <h1 className="mt-5 text-3xl font-bold text-stone-800">
              {animal.name}
            </h1>

            <p className="mt-2 text-stone-500">
              {animal.species} · {animal.breed || "Unknown breed"}
            </p>

            <div className="mt-8 grid gap-5 sm:grid-cols-3">
              <div>
                <p className="text-sm text-stone-400">Age</p>
                <p className="font-semibold text-stone-800">
                  {animal.age ?? "Unknown"}
                </p>
              </div>

              <div>
                <p className="text-sm text-stone-400">Gender</p>
                <p className="font-semibold text-stone-800">
                  {animal.gender || "Unknown"}
                </p>
              </div>

              <div>
                <p className="text-sm text-stone-400">Size</p>
                <p className="font-semibold text-stone-800">
                  {animal.size || "Unknown"}
                </p>
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-xl font-bold text-stone-800">
                About {animal.name}
              </h2>

              <p className="mt-3 leading-7 text-stone-600">
                {animal.description || "No description available."}
              </p>
            </div>

            <Link
            to={`/medical/${animal.id}`}
            className="mr-3 mt-8 inline-flex rounded-xl border border-emerald-800 px-6 py-3 font-semibold text-emerald-800 hover:bg-emerald-50"
            >
            View Medical Information
            </Link>

            {animal.adoption_status === "Available" && (
              <Link
                to={`/adopt?animal=${animal.id}`}
                className="mt-8 inline-flex rounded-xl bg-emerald-800 px-6 py-3 font-semibold text-white hover:bg-emerald-900"
              >
                Apply to Adopt
              </Link>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

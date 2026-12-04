// Author: Tia Ward
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  PawPrint,
  Search,
  ArrowLeft,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import AnimalCard from "../components/AnimalCard";

export default function Animals() {
  const [animals, setAnimals] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search
  const [search, setSearch] = useState("");

  // Filters
  const [speciesFilter, setSpeciesFilter] = useState("All");
  const [breedFilter, setBreedFilter] = useState("All");
  const [ageFilter, setAgeFilter] = useState("All");
  const [sizeFilter, setSizeFilter] = useState("All");
  const [genderFilter, setGenderFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Load animals from Supabase
  useEffect(() => {
    let mounted = true;

    async function fetchAnimals() {
      try {
        const { data, error } = await supabase
          .from("animals")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;

        if (mounted) {
          setAnimals(data || []);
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

    fetchAnimals();

    return () => {
      mounted = false;
    };
  }, []);

  // Get available breeds from database
  const breeds = useMemo(() => {
    return [
      ...new Set(
        animals
          .map((animal) => animal.breed)
          .filter(Boolean)
      ),
    ].sort();
  }, [animals]);

  // Filter animals
  const filteredAnimals = useMemo(() => {
    return animals.filter((animal) => {
      const term = search.toLowerCase().trim();

      const matchesSearch =
        !term ||
        animal.name?.toLowerCase().includes(term) ||
        animal.species?.toLowerCase().includes(term) ||
        animal.breed?.toLowerCase().includes(term);

      const matchesSpecies =
        speciesFilter === "All" ||
        animal.species?.toLowerCase() === speciesFilter.toLowerCase();

      const matchesBreed =
        breedFilter === "All" ||
        animal.breed === breedFilter;

      const matchesAge =
        ageFilter === "All" ||
        (ageFilter === "Young" && animal.age >= 0 && animal.age <= 2) ||
        (ageFilter === "Adult" && animal.age >= 3 && animal.age <= 7) ||
        (ageFilter === "Senior" && animal.age >= 8);

      const matchesSize =
        sizeFilter === "All" ||
        animal.size?.toLowerCase() === sizeFilter.toLowerCase();

      const matchesGender =
        genderFilter === "All" ||
        animal.gender?.toLowerCase() === genderFilter.toLowerCase();

      const matchesStatus =
        statusFilter === "All" ||
        animal.adoption_status?.toLowerCase() === statusFilter.toLowerCase();

      return (
        matchesSearch &&
        matchesSpecies &&
        matchesBreed &&
        matchesAge &&
        matchesSize &&
        matchesGender &&
        matchesStatus
      );
    });
  }, [
    animals,
    search,
    speciesFilter,
    breedFilter,
    ageFilter,
    sizeFilter,
    genderFilter,
    statusFilter,
  ]);

  // Reset filters
  function clearFilters() {
    setSearch("");
    setSpeciesFilter("All");
    setBreedFilter("All");
    setAgeFilter("All");
    setSizeFilter("All");
    setGenderFilter("All");
    setStatusFilter("All");
  }

  const hasActiveFilters =
    search !== "" ||
    speciesFilter !== "All" ||
    breedFilter !== "All" ||
    ageFilter !== "All" ||
    sizeFilter !== "All" ||
    genderFilter !== "All" ||
    statusFilter !== "All";

  return (
    <main className="min-h-screen bg-[#f7f6f1] p-6 md:p-10">
      <div className="mx-auto max-w-6xl">

        {/* Back Button */}
        <Link
          to="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        {/* Header */}
        <section className="rounded-3xl bg-emerald-900 p-8 text-white md:p-12">
          <div className="flex items-center gap-3">
            <PawPrint size={32} />

            <h1 className="text-3xl font-bold">
              Meet Your New Best Friend
            </h1>
          </div>

          <p className="mt-4 max-w-xl text-emerald-100">
            Every animal deserves a loving home.
            Find your perfect companion today!
          </p>
        </section>

        {/* Search and Filters */}
        <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">

          <div className="mb-5 flex items-center gap-2">
            <SlidersHorizontal
              size={22}
              className="text-emerald-800"
            />

            <h2 className="text-xl font-bold text-stone-800">
              Find Your Perfect Companion
            </h2>
          </div>

          {/* Search */}
          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
              size={20}
            />

            <input
              type="text"
              placeholder="Search by name, species, or breed..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-white py-4 pl-12 pr-4 outline-none focus:border-emerald-700"
            />
          </div>

          {/* Filter Options */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {/* Species */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-stone-700">
                Animal Type
              </label>

              <select
                value={speciesFilter}
                onChange={(e) => setSpeciesFilter(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-white p-3"
              >
                <option value="All">All</option>
                <option value="Dog">Dogs</option>
                <option value="Cat">Cats</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Breed */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-stone-700">
                Breed
              </label>

              <select
                value={breedFilter}
                onChange={(e) => setBreedFilter(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-white p-3"
              >
                <option value="All">All</option>

                {breeds.map((breed) => (
                  <option key={breed} value={breed}>
                    {breed}
                  </option>
                ))}
              </select>
            </div>

            {/* Age */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-stone-700">
                Age
              </label>

              <select
                value={ageFilter}
                onChange={(e) => setAgeFilter(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-white p-3"
              >
                <option value="All">All</option>
                <option value="Young">Young (0-2 years)</option>
                <option value="Adult">Adult (3-7 years)</option>
                <option value="Senior">Senior (8+ years)</option>
              </select>
            </div>

            {/* Size */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-stone-700">
                Size
              </label>

              <select
                value={sizeFilter}
                onChange={(e) => setSizeFilter(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-white p-3"
              >
                <option value="All">All</option>
                <option value="Small">Small</option>
                <option value="Medium">Medium</option>
                <option value="Large">Large</option>
              </select>
            </div>

            {/* Gender */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-stone-700">
                Gender
              </label>

              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-white p-3"
              >
                <option value="All">All</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            {/* Adoption Status */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-stone-700">
                Adoption Status
              </label>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-white p-3"
              >
                <option value="All">All</option>
                <option value="Available">Available</option>
                <option value="Pending">Pending</option>
                <option value="Adopted">Adopted</option>
              </select>
            </div>

          </div>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 inline-flex items-center gap-2 font-semibold text-red-600 hover:text-red-800"
            >
              <X size={17} />
              Clear All Filters
            </button>
          )}

        </section>

        {/* Results */}
        {loading ? (
          <p className="py-16 text-center text-stone-600">
            Loading animals...
          </p>
        ) : error ? (
          <p className="py-16 text-center text-red-600">
            {error}
          </p>
        ) : (
          <>
            <div className="mb-5 mt-8 flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-stone-800">
                Animal Listings
              </h2>

              <span className="text-sm text-stone-500">
                {filteredAnimals.length} of {animals.length} animals
              </span>
            </div>

            {filteredAnimals.length === 0 ? (
              <div className="rounded-2xl bg-white py-16 text-center">
                <PawPrint
                  size={45}
                  className="mx-auto text-stone-300"
                />

                <h3 className="mt-4 text-xl font-bold text-stone-800">
                  No animals found
                </h3>

                <p className="mt-2 text-stone-500">
                  Try changing your search or filters.
                </p>

                <button
                  onClick={clearFilters}
                  className="mt-5 rounded-xl bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredAnimals.map((animal) => (
                  <AnimalCard
                    key={animal.id}
                    animal={animal}
                  />
                ))}
              </div>
            )}
          </>
        )}

      </div>
    </main>
  );
}
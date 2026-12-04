import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

import { supabase } from "../lib/supabase";
import { styles } from "../lib/styles";

import {
    Syringe,
    HeartPulse,
    Utensils,
    PawPrint,
    ClipboardList
} from "lucide-react";

export default function MedicalInfo() {
    const { animalId } = useParams();

    const [animal, setAnimal] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadAnimal() {
            setLoading(true);
            setError("");
            setAnimal(null);

            try {
                const { data, error } = await supabase
                    .from("animals")
                    .select(`
                        id,
                        name,
                        breed,
                        image_url,
                        adoption_status,
                        vaccinations,
                        spayed_neutered,
                        dietary_needs,
                        behavior,
                        special_care
                    `)
                    .eq("id", animalId)
                    .maybeSingle();

                if (error) {
                    throw error;
                }

                if (!data) {
                    throw new Error("Animal not found.");
                }

                setAnimal(data);

            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        loadAnimal();
    }, [animalId]);

    if (loading) {
        return <p className="p-8">Loading medical information...</p>;
    }

    if (error || !animal) {
        return (
            <main className={styles.page}>
                <div className={styles.container}>
                    <p className="mb-4 text-red-700">
                        {error || "Animal not found."}
                    </p>

                    <Link
                        to="/dashboard"
                        className={styles.link}
                    >
                        Back to Dashboard
                    </Link>
                </div>
            </main>
        );
    }

    const medicalDetails = [
        {
            title: "Vaccinations",
            value: animal.vaccinations || "Not recorded",
            Icon: Syringe
        },
        {
            title: "Spayed / Neutered",
            value:
                animal.spayed_neutered === true
                    ? "Yes"
                    : animal.spayed_neutered === false
                        ? "No"
                        : "Unknown",
            Icon: HeartPulse
        },
        {
            title: "Dietary Needs",
            value: animal.dietary_needs || "Not recorded",
            Icon: Utensils
        },
        {
            title: "Behavior",
            value: animal.behavior || "Not recorded",
            Icon: PawPrint
        },
        {
            title: "Special Care",
            value: animal.special_care || "Not recorded",
            Icon: ClipboardList
        }
    ];

    return (
        <main className={styles.page}>

            <div className={styles.container}>

                <Link
                    to="/dashboard"
                    className={styles.link}
                >
                    ← Back to Dashboard
                </Link>

                <div className="my-6 flex flex-wrap items-center gap-6">

                    {animal.image_url && (
                        <img
                            src={animal.image_url}
                            alt={animal.name}
                            className="h-28 w-28 rounded-2xl object-cover"
                        />
                    )}

                    <div>
                        <h1 className={styles.heading}>
                            Medical & Care Information
                        </h1>

                        <p className="mt-2 text-stone-500">
                            {animal.name} - {animal.breed}
                        </p>
                    </div>

                </div>

                <div className={styles.grid}>

                    {medicalDetails.map(
                        ({ title, value, Icon }) => (
                            <section
                                key={title}
                                className={styles.card}
                            >
                                <Icon
                                    size={24}
                                    className="mb-3 text-emerald-800"
                                />

                                <h2 className="font-semibold text-stone-800">
                                    {title}
                                </h2>

                                <p className="mt-2 whitespace-pre-wrap text-stone-600">
                                    {value}
                                </p>
                            </section>
                        )
                    )}

                </div>

                <div className="mt-8 flex flex-wrap gap-4">

                    {animal.adoption_status === "Available" && (
                        <Link
                            to={`/adopt?animal=${animal.id}`}
                            className={styles.button}
                        >
                            Apply to Adopt
                        </Link>
                    )}

                    <Link
                        to={`/contact?animal=${animal.id}`}
                        className={styles.secondaryButton}
                    >
                        Ask a Question
                    </Link>

                </div>
            </div>
        </main>
    );
}

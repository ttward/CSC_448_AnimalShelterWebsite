// Author: Rebekah McNeely

import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function AdoptionApplication() {

    const [searchParams] = useSearchParams();
    const [animals, setAnimals] = useState([]);
    const [feedback, setFeedback] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const initialForm = {
        animal_id: searchParams.get("animal") || "",
        full_name: "",
        email: "",
        phone: "",
        address: "",
        housing_type: "",
        owns_home: "",
        other_pets: "",
        pet_experience: "",
        reason: ""
    };

    const [form, setForm] = useState(initialForm);

    // Retrieve animals that are available for adoption.
    useEffect(() => {
        async function loadAnimals() {
            const { data, error } = await supabase
                .from("animals")
                .select("id, name, breed")
                .eq("status", "Available");

            if (error) {
                setFeedback(error.message);
            } else {
                setAnimals(data);
            }
        }

        loadAnimals();
    }, []);

    function handleChange(e) {
        const { name, value } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitting(true);
        setFeedback("");

        try {
            const { data: sessionData } =
                await supabase.auth.getSession();

            const application = {
                ...form,
                animal_id: Number(form.animal_id),
                owns_home: form.owns_home === "yes",
                user_id: sessionData.session?.user.id ?? null
            };

            const { error } = await supabase
                .from("adoption_applications")
                .insert(application);

            if (error) {
                throw error;
            }

            setFeedback(
                "Your adoption application was submitted successfully!"
            );

            setForm({
                ...initialForm,
                animal_id: ""
            });

        } catch (error) {
            setFeedback(
                "Unable to submit application: " + error.message
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="page-container">

            <h1>Adoption Application</h1>

            <p>
                Complete the form below to apply to adopt
                one of our animals.
            </p>

            <form onSubmit={handleSubmit}>

                <label>
                    Select an Animal
                    <select
                        name="animal_id"
                        value={form.animal_id}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Choose an animal</option>

                        {animals.map(animal => (
                            <option
                                key={animal.id}
                                value={animal.id}
                            >
                                {animal.name} - {animal.breed}
                            </option>
                        ))}
                    </select>
                </label>

                <h2>Applicant Information</h2>

                <label>
                    Full Name
                    <input
                        name="full_name"
                        value={form.full_name}
                        onChange={handleChange}
                        required
                    />
                </label>

                <label>
                    Email
                    <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />
                </label>

                <label>
                    Phone Number
                    <input
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        required
                    />
                </label>

                <label>
                    Address
                    <input
                        name="address"
                        value={form.address}
                        onChange={handleChange}
                        required
                    />
                </label>

                <h2>Living Situation</h2>

                <label>
                    Housing Type
                    <select
                        name="housing_type"
                        value={form.housing_type}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select housing type</option>
                        <option>House</option>
                        <option>Apartment</option>
                        <option>Condominium</option>
                        <option>Other</option>
                    </select>
                </label>

                <label>
                    Do you own your home?
                    <select
                        name="owns_home"
                        value={form.owns_home}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select an answer</option>
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                    </select>
                </label>

                <label>
                    Do you currently have other pets?
                    <textarea
                        name="other_pets"
                        value={form.other_pets}
                        onChange={handleChange}
                    />
                </label>

                <h2>Pet Ownership Experience</h2>

                <label>
                    Describe your previous experience with pets.
                    <textarea
                        name="pet_experience"
                        value={form.pet_experience}
                        onChange={handleChange}
                        required
                    />
                </label>

                <label>
                    Why would you like to adopt this animal?
                    <textarea
                        name="reason"
                        value={form.reason}
                        onChange={handleChange}
                        required
                    />
                </label>

                <button type="submit" disabled={submitting}>
                    {submitting
                        ? "Submitting..."
                        : "Submit Application"}
                </button>

                <p role="status">{feedback}</p>

            </form>
        </main>
    );
}

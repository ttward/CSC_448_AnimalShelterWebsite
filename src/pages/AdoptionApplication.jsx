// Author: Rebekah McNeely

import { useState, useEffect } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { styles } from "../lib/styles";

export default function AdoptionApplication() {

    const [searchParams] = useSearchParams();
    const [animals, setAnimals] = useState([]);
    const [feedback, setFeedback] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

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
    async function loadData() {
        try {
            const {
                data: { user },
                error: authError
            } = await supabase.auth.getUser();

            if (authError || !user) {
                navigate("/login");
                return;
            }

            setUser(user);

            // Retrieve the user's profile.
            const {
                data: profile,
                error: profileError
            } = await supabase
                .from("profiles")
                .select("first_name, last_name, email")
                .eq("id", user.id)
                .maybeSingle();

            if (profileError) {
                throw profileError;
            }

            const fullName = [
                profile?.first_name ??
                    user.user_metadata?.firstName,
                profile?.last_name ??
                    user.user_metadata?.lastName
            ].filter(Boolean).join(" ");

            setForm(previous => ({
                ...previous,
                full_name: fullName,
                email: profile?.email ?? user.email ?? ""
            }));

            // Retrieve available animals.
            const { data, error } = await supabase
                .from("animals")
                .select("id, name, breed")
                .eq("adoption_status", "Available")
                .order("name");

            if (error) {
                throw error;
            }

            setAnimals(data ?? []);

        } catch (error) {
            setFeedback(error.message);
        } finally {
            setLoading(false);
        }
    }

    loadData();
}, [navigate]);

    function handleChange(e) {
        const { name, value } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    async function handleSubmit(e) {
    e.preventDefault();

    if (!user) {
        navigate("/login");
        return;
    }

    if (!animals.some(
        animal => String(animal.id) === String(form.animal_id)
    )) {
        setFeedback("Please select an available animal.");
        return;
    }

    setSubmitting(true);
    setFeedback("");

    try {
        const application = {
            ...form,
            animal_id: form.animal_id,
            owns_home: form.owns_home === "yes",
            user_id: user.id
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

        setForm(previous => ({
            ...initialForm,
            full_name: previous.full_name,
            email: previous.email,
            animal_id: ""
        }));

    } catch (error) {
        setFeedback(
            "Unable to submit application: " + error.message
        );
    } finally {
        setSubmitting(false);
    }
}

if (loading) {
    return <p className="p-8">Loading application...</p>;
}

if (!user) {
    return null;
}

return (
    <main className={styles.page}>
        <div className={styles.container}>

            <Link to="/dashboard" className={styles.link}>
                ← Back to Dashboard
            </Link>

            <h1 className={`${styles.heading} mt-6`}>
                Adoption Application
            </h1>

            <p className={styles.description}>
                Complete the form below to apply to adopt
                one of our animals.
            </p>

            <form
                onSubmit={handleSubmit}
                className={styles.form}
            >

                <label className={styles.label}>
                    Select an Animal

                    <select
                        name="animal_id"
                        value={form.animal_id}
                        onChange={handleChange}
                        className={styles.input}
                        required
                    >
                        <option value="">
                            Choose an animal
                        </option>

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

                <h2 className={styles.subheading}>
                    Applicant Information
                </h2>

                <div className={styles.grid}>
                    {[
                        ["full_name", "Full Name", "text"],
                        ["email", "Email", "email"],
                        ["phone", "Phone Number", "tel"],
                        ["address", "Address", "text"]
                    ].map(([name, label, type]) => (
                        <label
                            key={name}
                            className={styles.label}
                        >
                            {label}

                            <input
                                type={type}
                                name={name}
                                value={form[name]}
                                onChange={handleChange}
                                className={styles.input}
                                required
                            />
                        </label>
                    ))}
                </div>

                <h2 className={styles.subheading}>
                    Living Situation
                </h2>

                <div className={styles.grid}>

                    <label className={styles.label}>
                        Housing Type

                        <select
                            name="housing_type"
                            value={form.housing_type}
                            onChange={handleChange}
                            className={styles.input}
                            required
                        >
                            <option value="">Select housing type</option>
                            <option>House</option>
                            <option>Apartment</option>
                            <option>Condominium</option>
                            <option>Other</option>
                        </select>
                    </label>

                    <label className={styles.label}>
                        Do you own your home?

                        <select
                            name="owns_home"
                            value={form.owns_home}
                            onChange={handleChange}
                            className={styles.input}
                            required
                        >
                            <option value="">Select an answer</option>
                            <option value="yes">Yes</option>
                            <option value="no">No</option>
                        </select>
                    </label>

                </div>

                <label className={styles.label}>
                    Do you currently have other pets?

                    <textarea
                        name="other_pets"
                        value={form.other_pets}
                        onChange={handleChange}
                        className={styles.input}
                        rows={3}
                    />
                </label>

                <h2 className={styles.subheading}>
                    Pet Ownership Experience
                </h2>

                <label className={styles.label}>
                    Describe your previous experience with pets.

                    <textarea
                        name="pet_experience"
                        value={form.pet_experience}
                        onChange={handleChange}
                        className={styles.input}
                        rows={4}
                        required
                    />
                </label>

                <label className={styles.label}>
                    Why would you like to adopt this animal?

                    <textarea
                        name="reason"
                        value={form.reason}
                        onChange={handleChange}
                        className={styles.input}
                        rows={4}
                        required
                    />
                </label>

                <button
                    type="submit"
                    disabled={submitting}
                    className={`${styles.button} w-full`}
                >
                    {submitting
                        ? "Submitting..."
                        : "Submit Application"}
                </button>

                {feedback && (
                    <p
                        role="status"
                        className={styles.feedback}
                    >
                        {feedback}
                    </p>
                )}

            </form>
        </div>
    </main>
);   
}

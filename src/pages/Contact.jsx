// Author: Rebekah McNeely

import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { styles } from "../lib/styles";
import { MapPin, Phone, Mail, Clock } from "lucide-react";

export default function Contact() {

    const [searchParams] = useSearchParams();

    const initialForm = {
        full_name: "",
        email: "",
        animal_id: searchParams.get("animal") || "",
        subject: "",
        message: ""
    };

    const [form, setForm] = useState(initialForm);
    const [animals, setAnimals] = useState([]);
    const [feedback, setFeedback] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Replace these values with your shelter's information.
    const shelter = {
        address: "Shelter address goes here",
        phone: "",
        email: "",
        hours: "Shelter operating hours go here",
        facebook: "",
        instagram: ""
    };

    useEffect(() => {
        async function loadAnimals() {
            const { data, error } = await supabase
                .from("animals")
                .select("id, name")
                .order("name");

            if (error) {
                setFeedback(error.message);
            } else {
                setAnimals(data);
            }
        }

        loadAnimals();
    }, []);

    useEffect(() => {
    async function loadProfile() {
        const {
            data: { user }
        } = await supabase.auth.getUser();

        // Guests can still use the contact page.
        if (!user) {
            return;
        }

        const { data: profile } = await supabase
            .from("profiles")
            .select("first_name, last_name, email")
            .eq("id", user.id)
            .maybeSingle();

        const fullName = [
            profile?.first_name ??
                user.user_metadata?.firstName,
            profile?.last_name ??
                user.user_metadata?.lastName
        ].filter(Boolean).join(" ");

        setForm(previous => ({
            ...previous,
            full_name: previous.full_name || fullName,
            email: previous.email || profile?.email || user.email || ""
        }));
    }

    loadProfile();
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
            const contactMessage = {
                ...form,
                animal_id: form.animal_id || null
            };

            const { error } = await supabase
                .from("contact_messages")
                .insert(contactMessage);

            if (error) {
                throw error;
            }

            setFeedback(
                "Your message was sent successfully!"
            );

            setForm(previous => ({
                ...initialForm,
                full_name: previous.full_name,
                email: previous.email,
                animal_id: ""
            }));

        } catch (error) {
            setFeedback(
                "Unable to send message: " + error.message
            );
        } finally {
            setSubmitting(false);
        }
    }

   return (
    <main className={styles.page}>

        <div className="mx-auto max-w-6xl">

            <Link
                to="/dashboard"
                className={styles.link}
            >
                ← Back to Dashboard
            </Link>

            <h1 className={`${styles.heading} mt-6`}>
                Contact Us
            </h1>

            <p className={styles.description}>
                Contact our shelter with questions about
                adoption, volunteering, or specific animals.
            </p>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">

                <section className={`${styles.card} lg:col-span-2`}>

                    <h2 className="mb-6 text-xl font-semibold text-stone-800">
                        Send Us a Message
                    </h2>

                    <form
                        onSubmit={handleSubmit}
                        className={styles.form}
                    >

                        <div className={styles.grid}>
                            <label className={styles.label}>
                                Full Name

                                <input
                                    name="full_name"
                                    value={form.full_name}
                                    onChange={handleChange}
                                    className={styles.input}
                                    required
                                />
                            </label>

                            <label className={styles.label}>
                                Email Address

                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    className={styles.input}
                                    required
                                />
                            </label>
                        </div>

                        <label className={styles.label}>
                            Which animal are you asking about?

                            <select
                                name="animal_id"
                                value={form.animal_id}
                                onChange={handleChange}
                                className={styles.input}
                            >
                                <option value="">
                                    General Inquiry
                                </option>

                                {animals.map(animal => (
                                    <option
                                        key={animal.id}
                                        value={animal.id}
                                    >
                                        {animal.name}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className={styles.label}>
                            Subject

                            <input
                                name="subject"
                                value={form.subject}
                                onChange={handleChange}
                                className={styles.input}
                                required
                            />
                        </label>

                        <label className={styles.label}>
                            Message

                            <textarea
                                name="message"
                                value={form.message}
                                onChange={handleChange}
                                className={styles.input}
                                rows={6}
                                required
                            />
                        </label>

                        <button
                            type="submit"
                            disabled={submitting}
                            className={`${styles.button} w-full`}
                        >
                            {submitting
                                ? "Sending..."
                                : "Send Message"}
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
                </section>

                <aside className={`${styles.card} space-y-6`}>

                    <h2 className="text-xl font-semibold text-stone-800">
                        Shelter Information
                    </h2>

                    <div className="flex items-start gap-3">
                        <MapPin className="shrink-0 text-emerald-800" />

                        <div>
                            <h3 className="font-semibold">
                                Location
                            </h3>

                            <p className="mt-1 text-sm text-stone-600">
                                {shelter.address}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <Phone className="shrink-0 text-emerald-800" />

                        <div>
                            <h3 className="font-semibold">
                                Phone
                            </h3>

                            {shelter.phone ? (
                                <a href={`tel:${shelter.phone}`}>
                                    {shelter.phone}
                                </a>
                            ) : (
                                <p>Coming soon</p>
                            )}
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <Mail className="shrink-0 text-emerald-800" />

                        <div>
                            <h3 className="font-semibold">
                                Email
                            </h3>

                            {shelter.email ? (
                                <a href={`mailto:${shelter.email}`}>
                                    {shelter.email}
                                </a>
                            ) : (
                                <p>Coming soon</p>
                            )}
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <Clock className="shrink-0 text-emerald-800" />

                        <div>
                            <h3 className="font-semibold">
                                Operating Hours
                            </h3>

                            <p className="mt-1 text-sm text-stone-600">
                                {shelter.hours}
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        {shelter.facebook && (
                            <a
                                href={shelter.facebook}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.link}
                            >
                                Facebook
                            </a>
                        )}

                        {shelter.instagram && (
                            <a
                                href={shelter.instagram}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.link}
                            >
                                Instagram
                            </a>
                        )}
                    </div>

                </aside>

            </div>
        </div>
    </main>
);
}

// Author: Rebekah McNeely

import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "../supabaseClient";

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
                animal_id: form.animal_id
                    ? Number(form.animal_id)
                    : null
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

            setForm({
                ...initialForm,
                animal_id: ""
            });

        } catch (error) {
            setFeedback(
                "Unable to send message: " + error.message
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="page-container">

            <h1>Contact Us</h1>

            <p>
                Contact our shelter with questions about
                adoption, volunteering, or specific animals.
            </p>

            <div className="contact-layout">

                <section>
                    <h2>Send Us a Message</h2>

                    <form onSubmit={handleSubmit}>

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
                            Email Address
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label>
                            Which animal are you asking about?

                            <select
                                name="animal_id"
                                value={form.animal_id}
                                onChange={handleChange}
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

                        <label>
                            Subject
                            <input
                                name="subject"
                                value={form.subject}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label>
                            Message
                            <textarea
                                name="message"
                                value={form.message}
                                onChange={handleChange}
                                rows={6}
                                required
                            />
                        </label>

                        <button
                            type="submit"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Sending..."
                                : "Send Message"}
                        </button>

                        <p role="status">{feedback}</p>

                    </form>
                </section>

                <aside className="info-card">

                    <h2>Shelter Information</h2>

                    <h3>Location</h3>
                    <p>{shelter.address}</p>

                    <h3>Phone</h3>
                    <p>
                        {shelter.phone ? (
                            <a href={`tel:${shelter.phone}`}>
                                {shelter.phone}
                            </a>
                        ) : "Phone number coming soon"}
                    </p>

                    <h3>Email</h3>
                    <p>
                        {shelter.email ? (
                            <a href={`mailto:${shelter.email}`}>
                                {shelter.email}
                            </a>
                        ) : "Email address coming soon"}
                    </p>

                    <h3>Operating Hours</h3>
                    <p>{shelter.hours}</p>

                    <h3>Follow Us</h3>

                    {shelter.facebook && (
                        <p>
                            <a href={shelter.facebook}
                                target="_blank"
                                rel="noopener noreferrer">
                                Facebook
                            </a>
                        </p>
                    )}

                    {shelter.instagram && (
                        <p>
                            <a href={shelter.instagram}
                                target="_blank"
                                rel="noopener noreferrer">
                                Instagram
                            </a>
                        </p>
                    )}

                </aside>
            </div>
        </main>
    );
}

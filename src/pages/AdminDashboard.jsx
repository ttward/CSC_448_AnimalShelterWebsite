// Author: Rebekah McNeely

import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

const emptyAnimal = {
    name: "",
    type: "Dog",
    breed: "",
    age: "",
    gender: "Female",
    size: "Medium",
    description: "",
    photo_url: "",
    status: "Available",
    vaccinations: "",
    spayed_neutered: null,
    dietary_needs: "",
    behavior: "",
    special_care: ""
};

export default function AdminDashboard() {

    const [isAdmin, setIsAdmin] = useState(null);
    const [animals, setAnimals] = useState([]);
    const [applications, setApplications] = useState([]);
    const [volunteers, setVolunteers] = useState([]);
    const [messages, setMessages] = useState([]);

    const [animal, setAnimal] = useState(emptyAnimal);
    const [editingId, setEditingId] = useState(null);
    const [activeTab, setActiveTab] = useState("animals");
    const [feedback, setFeedback] = useState("");

    // Verify administrator permissions.
    useEffect(() => {
        async function checkAdmin() {
            const { data, error } =
                await supabase.rpc("is_admin");

            setIsAdmin(!error && data === true);
        }

        checkAdmin();
    }, []);

    // Load database records after authorization.
    useEffect(() => {
        if (isAdmin) {
            loadData();
        }
    }, [isAdmin]);

    async function loadData() {
        const tables = [
            ["animals", setAnimals],
            ["adoption_applications", setApplications],
            ["volunteers", setVolunteers],
            ["contact_messages", setMessages]
        ];

        for (const [table, setter] of tables) {
            const { data, error } = await supabase
                .from(table)
                .select("*")
                .order("id");

            if (error) {
                setFeedback(error.message);
            } else {
                setter(data);
            }
        }
    }

    // Update form state whenever an input changes.
    function handleChange(e) {
        const { name, value } = e.target;

        setAnimal(previous => ({
            ...previous,
            [name]: value
        }));
    }

    // Insert a new animal or update an existing one.
    async function saveAnimal(e) {
        e.preventDefault();

        const animalData = {
            ...animal,
            age: animal.age === "" ? null : Number(animal.age)
        };

        let result;

        if (editingId !== null) {
            result = await supabase
                .from("animals")
                .update(animalData)
                .eq("id", editingId);
        } else {
            result = await supabase
                .from("animals")
                .insert(animalData);
        }

        if (result.error) {
            setFeedback(result.error.message);
            return;
        }

        setFeedback("Animal saved successfully.");
        setAnimal(emptyAnimal);
        setEditingId(null);

        await loadData();
    }

    // Populate the form with an existing animal.
    function editAnimal(selectedAnimal) {
        const { id, ...fields } = selectedAnimal;

        setAnimal({
            ...emptyAnimal,
            ...fields
        });

        setEditingId(id);
    }

    // Remove an animal from the database.
    async function deleteAnimal(id) {
        if (!window.confirm("Delete this animal?")) {
            return;
        }

        const { error } = await supabase
            .from("animals")
            .delete()
            .eq("id", id);

        if (error) {
            setFeedback(error.message);
        } else {
            setFeedback("Animal deleted.");
            await loadData();
        }
    }

    // Update application, volunteer, animal or message status.
    async function updateStatus(table, id, status) {
        const { error } = await supabase
            .from(table)
            .update({ status })
            .eq("id", id);

        if (error) {
            setFeedback(error.message);
        } else {
            setFeedback("Status updated.");
            await loadData();
        }
    }

    if (isAdmin === null) {
        return <p>Checking permissions...</p>;
    }

    if (!isAdmin) {
        return <h2>Administrator access required.</h2>;
    }

    return (
        <main className="page-container">

            <h1>Admin Dashboard</h1>

            <div className="dashboard-stats">
                <div>Animals: {animals.length}</div>
                <div>Applications: {applications.length}</div>
                <div>Volunteers: {volunteers.length}</div>
            </div>

            <nav className="dashboard-tabs">
                {["animals", "applications", "volunteers",
                    "messages"].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                    >
                        {tab}
                    </button>
                ))}
            </nav>

            <p role="status">{feedback}</p>

            {activeTab === "animals" && (
                <section>
                    <h2>
                        {editingId !== null
                            ? "Edit Animal"
                            : "Add Animal"}
                    </h2>

                    <form onSubmit={saveAnimal}>

                        <label>
                            Animal Name
                            <input
                                name="name"
                                value={animal.name}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label>
                            Animal Type
                            <select
                                name="type"
                                value={animal.type}
                                onChange={handleChange}
                            >
                                <option>Dog</option>
                                <option>Cat</option>
                                <option>Other</option>
                            </select>
                        </label>

                        <label>
                            Breed
                            <input
                                name="breed"
                                value={animal.breed ?? ""}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            Age (years)
                            <input
                                type="number"
                                min="0"
                                name="age"
                                value={animal.age ?? ""}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            Gender
                            <select
                                name="gender"
                                value={animal.gender}
                                onChange={handleChange}
                            >
                                <option>Female</option>
                                <option>Male</option>
                                <option>Unknown</option>
                            </select>
                        </label>

                        <label>
                            Size
                            <select
                                name="size"
                                value={animal.size}
                                onChange={handleChange}
                            >
                                <option>Small</option>
                                <option>Medium</option>
                                <option>Large</option>
                            </select>
                        </label>

                        <label>
                            Photo URL
                            <input
                                type="url"
                                name="photo_url"
                                value={animal.photo_url ?? ""}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            Description
                            <textarea
                                name="description"
                                value={animal.description ?? ""}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            Adoption Status
                            <select
                                name="status"
                                value={animal.status}
                                onChange={handleChange}
                            >
                                <option>Available</option>
                                <option>Pending</option>
                                <option>Adopted</option>
                            </select>
                        </label>

                        <h3>Medical and Care Information</h3>

                        <label>
                            Vaccinations
                            <textarea
                                name="vaccinations"
                                value={animal.vaccinations ?? ""}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            Spayed or Neutered
                            <select
                                value={
                                    animal.spayed_neutered === null
                                        ? "unknown"
                                        : String(animal.spayed_neutered)
                                }
                                onChange={e => setAnimal(previous => ({
                                    ...previous,
                                    spayed_neutered:
                                        e.target.value === "unknown"
                                            ? null
                                            : e.target.value === "true"
                                }))}
                            >
                                <option value="unknown">Unknown</option>
                                <option value="true">Yes</option>
                                <option value="false">No</option>
                            </select>
                        </label>

                        <label>
                            Dietary Needs
                            <textarea
                                name="dietary_needs"
                                value={animal.dietary_needs ?? ""}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            Behavioral Information
                            <textarea
                                name="behavior"
                                value={animal.behavior ?? ""}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            Special Care
                            <textarea
                                name="special_care"
                                value={animal.special_care ?? ""}
                                onChange={handleChange}
                            />
                        </label>

                        <button type="submit">
                            {editingId !== null
                                ? "Save Changes"
                                : "Add Animal"}
                        </button>

                        {editingId !== null && (
                            <button
                                type="button"
                                onClick={() => {
                                    setAnimal(emptyAnimal);
                                    setEditingId(null);
                                }}
                            >
                                Cancel
                            </button>
                        )}

                    </form>

                    <h2>Manage Animals</h2>

                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Breed</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {animals.map(item => (
                                    <tr key={item.id}>
                                        <td>{item.name}</td>
                                        <td>{item.breed}</td>

                                        <td>
                                            <select
                                                aria-label={`${item.name} status`}
                                                value={item.status}
                                                onChange={e =>
                                                    updateStatus(
                                                        "animals",
                                                        item.id,
                                                        e.target.value
                                                    )
                                                }
                                            >
                                                <option>Available</option>
                                                <option>Pending</option>
                                                <option>Adopted</option>
                                            </select>
                                        </td>

                                        <td>
                                            <button onClick={() =>
                                                editAnimal(item)
                                            }>
                                                Edit
                                            </button>

                                            <button onClick={() =>
                                                deleteAnimal(item.id)
                                            }>
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {activeTab === "applications" && (
                <section>
                    <h2>Adoption Applications</h2>

                    {applications.map(application => (
                        <article className="info-card"
                            key={application.id}>

                            <h3>{application.full_name}</h3>

                            <p>Email: {application.email}</p>
                            <p>Phone: {application.phone}</p>
                            <p>Address: {application.address}</p>

                            <p>Animal: {
                                animals.find(a =>
                                    a.id === application.animal_id
                                )?.name ?? "Removed animal"
                            }</p>

                            <p>Housing: {application.housing_type}</p>
                            <p>Owns home: {
                                application.owns_home ? "Yes" : "No"
                            }</p>

                            <p>Other pets: {application.other_pets}</p>
                            <p>Experience: {application.pet_experience}</p>
                            <p>Reason: {application.reason}</p>
                            <p>Status: {application.status}</p>

                            <button onClick={() =>
                                updateStatus(
                                    "adoption_applications",
                                    application.id,
                                    "Approved"
                                )
                            }>
                                Approve
                            </button>

                            <button onClick={() =>
                                updateStatus(
                                    "adoption_applications",
                                    application.id,
                                    "Rejected"
                                )
                            }>
                                Reject
                            </button>

                        </article>
                    ))}
                </section>
            )}

            {activeTab === "volunteers" && (
                <section>
                    <h2>Volunteer Registrations</h2>

                    {volunteers.map(volunteer => (
                        <article className="info-card"
                            key={volunteer.id}>

                            <h3>{volunteer.full_name}</h3>
                            <p>Email: {volunteer.email}</p>
                            <p>Phone: {volunteer.phone}</p>
                            <p>Availability: {volunteer.availability}</p>
                            <p>Experience: {volunteer.experience}</p>
                            <p>Status: {volunteer.status}</p>

                            <button onClick={() =>
                                updateStatus(
                                    "volunteers",
                                    volunteer.id,
                                    "Approved"
                                )
                            }>
                                Approve
                            </button>

                            <button onClick={() =>
                                updateStatus(
                                    "volunteers",
                                    volunteer.id,
                                    "Rejected"
                                )
                            }>
                                Reject
                            </button>

                        </article>
                    ))}
                </section>
            )}

            {activeTab === "messages" && (
                <section>
                    <h2>Contact Messages</h2>

                    {messages.map(message => (
                        <article className="info-card"
                            key={message.id}>

                            <h3>{message.subject}</h3>
                            <p>From: {message.full_name}</p>
                            <p>Email: {message.email}</p>
                            <p>Animal: {
                                animals.find(a =>
                                    a.id === message.animal_id
                                )?.name ?? "General inquiry"
                            }</p>
                            <p>{message.message}</p>
                            <p>Status: {message.status}</p>

                            <button onClick={() =>
                                updateStatus(
                                    "contact_messages",
                                    message.id,
                                    "Read"
                                )
                            }>
                                Mark as Read
                            </button>

                            <button onClick={() =>
                                updateStatus(
                                    "contact_messages",
                                    message.id,
                                    "Resolved"
                                )
                            }>
                                Resolve
                            </button>

                        </article>
                    ))}
                </section>
            )}

        </main>
    );
}

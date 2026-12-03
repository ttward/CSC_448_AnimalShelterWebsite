// Author: Rebekah McNeely

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { styles } from "../lib/styles";
import { PawPrint, ClipboardList, Users, Mail } from "lucide-react";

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
            age: 
                animal.age === "" || animal.age === null 
                ? null
                : Number(animal.age)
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
    const editableFields = Object.fromEntries(
        Object.keys(emptyAnimal).map(key => [
            key,
            selectedAnimal[key] ?? emptyAnimal[key]
        ])
    );

    setAnimal(editableFields);
    setEditingId(selectedAnimal.id);
    setActiveTab("animals");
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

   
    // Display loading message while checking permissions.
    if (isAdmin === null) {
        return (
            <main className={styles.page}>
                <div className={styles.container}>
                    <p className="text-center text-stone-600">
                        Checking permissions...
                    </p>
                </div>
            </main>
        );
    }

    // Prevent unauthorized users from accessing the dashboard.
    if (!isAdmin) {
        return (
            <main className={styles.page}>
                <div className={`${styles.container} text-center`}>

                    <h2 className={styles.heading}>
                        Access Denied
                    </h2>

                    <p className={styles.description}>
                        Administrator access is required to view this page.
                    </p>

                    <Link
                        to="/dashboard"
                        className={styles.button}
                    >
                        Return to Dashboard
                    </Link>

                </div>
            </main>
        );
    }

    return (
        <main className={styles.page}>
            <div className="mx-auto max-w-7xl">

                {/* Dashboard Header */}

                <Link
                    to="/dashboard"
                    className={styles.link}
                >
                    ← Back to Dashboard
                </Link>

                <h1 className={`${styles.heading} mt-6`}>
                    Admin Dashboard
                </h1>

                <p className={styles.description}>
                    Manage animals, adoption applications,
                    volunteers, and shelter communications.
                </p>


                {/* Dashboard Summary Cards */}

                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

                    {[
                        {
                            label: "Animals",
                            count: animals.length,
                            Icon: PawPrint,
                            tab: "animals"
                        },
                        {
                            label: "Applications",
                            count: applications.length,
                            Icon: ClipboardList,
                            tab: "applications"
                        },
                        {
                            label: "Volunteers",
                            count: volunteers.length,
                            Icon: Users,
                            tab: "volunteers"
                        },
                        {
                            label: "Messages",
                            count: messages.length,
                            Icon: Mail,
                            tab: "messages"
                        }
                    ].map(({ label, count, Icon, tab }) => (

                        <button
                            key={label}
                            type="button"
                            onClick={() => setActiveTab(tab)}
                            className={`${styles.card}
                                text-left transition
                                hover:border-emerald-700
                                hover:shadow-md
                                ${activeTab === tab
                                    ? "ring-2 ring-emerald-700"
                                    : ""
                                }`}
                        >

                            <Icon
                                size={28}
                                className="mb-3 text-emerald-800"
                            />

                            <p className="text-sm font-medium text-stone-500">
                                {label}
                            </p>

                            <p className="mt-1 text-3xl font-bold text-stone-800">
                                {count}
                            </p>

                        </button>
                    ))}

                </div>


                {/* Dashboard Navigation Tabs */}

                <nav className="my-6 flex flex-wrap gap-3">

                    {[
                        "animals",
                        "applications",
                        "volunteers",
                        "messages"
                    ].map(tab => (

                        <button
                            key={tab}
                            type="button"
                            onClick={() => setActiveTab(tab)}
                            className={
                                activeTab === tab
                                    ? `${styles.button} capitalize`
                                    : `${styles.secondaryButton} capitalize`
                            }
                        >
                            {tab}
                        </button>

                    ))}

                </nav>


                {/* Feedback Messages */}

                {feedback && (
                    <p
                        role="status"
                        className={`${styles.feedback} mb-6`}
                    >
                        {feedback}
                    </p>
                )}


                {/* ======================================== */}
                {/* ANIMALS TAB                              */}
                {/* ======================================== */}

                {activeTab === "animals" && (

                    <div className="space-y-6">

                        {/* Add or Edit Animal Form */}

                        <section className={styles.card}>

                            <h2 className="mb-6 text-2xl font-bold text-stone-800">
                                {editingId !== null
                                    ? "Edit Animal"
                                    : "Add Animal"}
                            </h2>

                            <form
                                onSubmit={saveAnimal}
                                className="grid grid-cols-1 gap-5 md:grid-cols-2"
                            >

                                {/* General Animal Information */}

                                <h3 className="border-b border-stone-200 pb-3
                                    text-lg font-semibold text-emerald-800
                                    md:col-span-2">
                                    General Information
                                </h3>


                                <label className={styles.label}>
                                    Animal Name

                                    <input
                                        name="name"
                                        value={animal.name}
                                        onChange={handleChange}
                                        className={styles.input}
                                        required
                                    />

                                </label>


                                <label className={styles.label}>
                                    Animal Type

                                    <select
                                        name="type"
                                        value={animal.type}
                                        onChange={handleChange}
                                        className={styles.input}
                                    >
                                        <option>Dog</option>
                                        <option>Cat</option>
                                        <option>Other</option>
                                    </select>

                                </label>


                                <label className={styles.label}>
                                    Breed

                                    <input
                                        name="breed"
                                        value={animal.breed ?? ""}
                                        onChange={handleChange}
                                        className={styles.input}
                                    />

                                </label>


                                <label className={styles.label}>
                                    Age (years)

                                    <input
                                        type="number"
                                        min="0"
                                        name="age"
                                        value={animal.age ?? ""}
                                        onChange={handleChange}
                                        className={styles.input}
                                    />

                                </label>


                                <label className={styles.label}>
                                    Gender

                                    <select
                                        name="gender"
                                        value={animal.gender}
                                        onChange={handleChange}
                                        className={styles.input}
                                    >
                                        <option>Female</option>
                                        <option>Male</option>
                                        <option>Unknown</option>
                                    </select>

                                </label>


                                <label className={styles.label}>
                                    Size

                                    <select
                                        name="size"
                                        value={animal.size}
                                        onChange={handleChange}
                                        className={styles.input}
                                    >
                                        <option>Small</option>
                                        <option>Medium</option>
                                        <option>Large</option>
                                    </select>

                                </label>


                                <label className={styles.label}>
                                    Photo URL

                                    <input
                                        type="url"
                                        name="photo_url"
                                        value={animal.photo_url ?? ""}
                                        onChange={handleChange}
                                        className={styles.input}
                                        placeholder="https://example.com/photo.jpg"
                                    />

                                </label>


                                <label className={styles.label}>
                                    Adoption Status

                                    <select
                                        name="status"
                                        value={animal.status}
                                        onChange={handleChange}
                                        className={styles.input}
                                    >
                                        <option>Available</option>
                                        <option>Pending</option>
                                        <option>Adopted</option>
                                    </select>

                                </label>


                                <label className={`${styles.label} md:col-span-2`}>
                                    Description

                                    <textarea
                                        name="description"
                                        value={animal.description ?? ""}
                                        onChange={handleChange}
                                        className={styles.input}
                                        rows={4}
                                        placeholder="Describe the animal..."
                                    />

                                </label>


                                {/* Medical and Care Information */}

                                <h3 className="mt-4 border-b border-stone-200
                                    pb-3 text-lg font-semibold
                                    text-emerald-800 md:col-span-2">
                                    Medical and Care Information
                                </h3>


                                <label className={styles.label}>
                                    Vaccinations

                                    <textarea
                                        name="vaccinations"
                                        value={animal.vaccinations ?? ""}
                                        onChange={handleChange}
                                        className={styles.input}
                                        rows={3}
                                    />

                                </label>


                                <label className={styles.label}>
                                    Spayed or Neutered

                                    <select
                                        value={
                                            animal.spayed_neutered == null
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
                                        className={styles.input}
                                    >
                                        <option value="unknown">
                                            Unknown
                                        </option>

                                        <option value="true">
                                            Yes
                                        </option>

                                        <option value="false">
                                            No
                                        </option>

                                    </select>

                                </label>


                                <label className={styles.label}>
                                    Dietary Needs

                                    <textarea
                                        name="dietary_needs"
                                        value={animal.dietary_needs ?? ""}
                                        onChange={handleChange}
                                        className={styles.input}
                                        rows={3}
                                    />

                                </label>


                                <label className={styles.label}>
                                    Behavioral Information

                                    <textarea
                                        name="behavior"
                                        value={animal.behavior ?? ""}
                                        onChange={handleChange}
                                        className={styles.input}
                                        rows={3}
                                    />

                                </label>


                                <label className={`${styles.label} md:col-span-2`}>
                                    Special Care

                                    <textarea
                                        name="special_care"
                                        value={animal.special_care ?? ""}
                                        onChange={handleChange}
                                        className={styles.input}
                                        rows={4}
                                    />

                                </label>


                                {/* Form Buttons */}

                                <div className="flex flex-wrap gap-3 md:col-span-2">

                                    <button
                                        type="submit"
                                        className={styles.button}
                                    >
                                        {editingId !== null
                                            ? "Save Changes"
                                            : "Add Animal"}
                                    </button>

                                    {editingId !== null && (

                                        <button
                                            type="button"
                                            className={styles.secondaryButton}
                                            onClick={() => {
                                                setAnimal(emptyAnimal);
                                                setEditingId(null);
                                            }}
                                        >
                                            Cancel
                                        </button>

                                    )}

                                </div>

                            </form>

                        </section>


                        {/* Manage Existing Animals */}

                        <section className={styles.card}>

                            <h2 className="mb-6 text-2xl font-bold text-stone-800">
                                Manage Animals
                            </h2>

                            {animals.length === 0 ? (

                                <p className="rounded-xl bg-stone-50
                                    p-6 text-center text-stone-500">
                                    No animals found.
                                </p>

                            ) : (

                                <div className="overflow-x-auto">

                                    <table className="w-full text-left text-sm">

                                        <thead className="bg-stone-100 text-stone-700">

                                            <tr>
                                                <th className="rounded-tl-xl p-4">
                                                    Animal
                                                </th>

                                                <th className="p-4">
                                                    Breed
                                                </th>

                                                <th className="p-4">
                                                    Status
                                                </th>

                                                <th className="rounded-tr-xl p-4">
                                                    Actions
                                                </th>
                                            </tr>

                                        </thead>

                                        <tbody>

                                            {animals.map(item => (

                                                <tr
                                                    key={item.id}
                                                    className="border-b border-stone-200
                                                        transition hover:bg-stone-50"
                                                >

                                                    <td className="p-4">

                                                        <div className="flex items-center gap-3">

                                                            {item.photo_url ? (

                                                                <img
                                                                    src={item.photo_url}
                                                                    alt={item.name}
                                                                    className="h-14 w-14
                                                                        rounded-xl object-cover"
                                                                />

                                                            ) : (

                                                                <div className="flex h-14 w-14
                                                                    shrink-0 items-center
                                                                    justify-center rounded-xl
                                                                    bg-emerald-50">

                                                                    <PawPrint
                                                                        size={24}
                                                                        className="text-emerald-800"
                                                                    />

                                                                </div>

                                                            )}

                                                            <div>

                                                                <p className="font-semibold
                                                                    text-stone-800">
                                                                    {item.name}
                                                                </p>

                                                                <p className="text-xs text-stone-500">
                                                                    {item.type}
                                                                </p>

                                                            </div>

                                                        </div>

                                                    </td>


                                                    <td className="p-4 text-stone-600">
                                                        {item.breed || "Unknown"}
                                                    </td>


                                                    <td className="p-4">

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
                                                            className={`rounded-lg border
                                                                border-stone-200 px-3 py-2
                                                                font-medium outline-none
                                                                ${item.status === "Available"
                                                                    ? "bg-emerald-50 text-emerald-800"
                                                                    : item.status === "Pending"
                                                                        ? "bg-amber-50 text-amber-800"
                                                                        : "bg-stone-100 text-stone-700"
                                                                }`}
                                                        >
                                                            <option>Available</option>
                                                            <option>Pending</option>
                                                            <option>Adopted</option>
                                                        </select>

                                                    </td>


                                                    <td className="p-4">

                                                        <div className="flex flex-wrap gap-2">

                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    editAnimal(item);
                                                                    window.scrollTo({
                                                                        top: 0,
                                                                        behavior: "smooth"
                                                                    });
                                                                }}
                                                                className="rounded-lg
                                                                    border border-stone-300
                                                                    px-4 py-2 font-medium
                                                                    text-stone-700
                                                                    hover:bg-stone-100"
                                                            >
                                                                Edit
                                                            </button>


                                                            <Link
                                                                to={`/medical/${item.id}`}
                                                                className="rounded-lg
                                                                    bg-emerald-50 px-4 py-2
                                                                    font-medium text-emerald-800
                                                                    hover:bg-emerald-100"
                                                            >
                                                                Medical
                                                            </Link>


                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    deleteAnimal(item.id)
                                                                }
                                                                className={styles.dangerButton}
                                                            >
                                                                Delete
                                                            </button>

                                                        </div>

                                                    </td>

                                                </tr>

                                            ))}

                                        </tbody>

                                    </table>

                                </div>

                            )}

                        </section>

                    </div>

                )}


                {/* ======================================== */}
                {/* ADOPTION APPLICATIONS TAB                */}
                {/* ======================================== */}

                {activeTab === "applications" && (

                    <section className={styles.card}>

                        <h2 className="mb-6 text-2xl font-bold text-stone-800">
                            Adoption Applications
                        </h2>

                        {applications.length === 0 ? (

                            <p className="rounded-xl bg-stone-50
                                p-6 text-center text-stone-500">
                                No adoption applications found.
                            </p>

                        ) : (

                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

                                {applications.map(application => (

                                    <article
                                        key={application.id}
                                        className={styles.card}
                                    >

                                        {/* Applicant Header */}

                                        <div className="mb-4 flex flex-wrap
                                            items-center justify-between gap-3">

                                            <h3 className="text-xl font-bold text-stone-800">
                                                {application.full_name}
                                            </h3>

                                            <span className={`rounded-full px-3 py-1
                                                text-xs font-semibold
                                                ${application.status === "Approved"
                                                    ? "bg-emerald-100 text-emerald-800"
                                                    : application.status === "Rejected"
                                                        ? "bg-red-100 text-red-800"
                                                        : "bg-amber-100 text-amber-800"
                                                }`}>
                                                {application.status}
                                            </span>

                                        </div>


                                        {/* Applicant Information */}

                                        <div className="space-y-2 text-sm text-stone-600">

                                            <p>
                                                <strong>Email: </strong>
                                                {application.email}
                                            </p>

                                            <p>
                                                <strong>Phone: </strong>
                                                {application.phone}
                                            </p>

                                            <p>
                                                <strong>Address: </strong>
                                                {application.address}
                                            </p>

                                            <p>
                                                <strong>Animal: </strong>
                                                {
                                                    animals.find(a =>
                                                        String(a.id) ===
                                                        String(application.animal_id)
                                                    )?.name ?? "Removed animal"
                                                }
                                            </p>

                                        </div>


                                        {/* Housing Information */}

                                        <div className="mt-4 rounded-xl
                                            bg-stone-50 p-4">

                                            <h4 className="mb-3 font-semibold text-stone-800">
                                                Living Situation
                                            </h4>

                                            <div className="space-y-2 text-sm text-stone-600">

                                                <p>
                                                    <strong>Housing: </strong>
                                                    {application.housing_type}
                                                </p>

                                                <p>
                                                    <strong>Owns home: </strong>
                                                    {
                                                        application.owns_home === true
                                                            ? "Yes"
                                                            : application.owns_home === false
                                                                ? "No"
                                                                : "Unknown"
                                                    }
                                                </p>

                                                <p>
                                                    <strong>Other pets: </strong>
                                                    {application.other_pets || "None listed"}
                                                </p>

                                            </div>

                                        </div>


                                        {/* Experience and Adoption Reason */}

                                        <div className="mt-4 space-y-3
                                            text-sm text-stone-600">

                                            <div>
                                                <h4 className="font-semibold text-stone-800">
                                                    Pet Experience
                                                </h4>

                                                <p className="mt-1 whitespace-pre-wrap">
                                                    {application.pet_experience || "Not provided"}
                                                </p>
                                            </div>

                                            <div>
                                                <h4 className="font-semibold text-stone-800">
                                                    Reason for Adoption
                                                </h4>

                                                <p className="mt-1 whitespace-pre-wrap">
                                                    {application.reason || "Not provided"}
                                                </p>
                                            </div>

                                        </div>


                                        {/* Application Action Buttons */}

                                        <div className="mt-6 flex flex-wrap gap-3
                                            border-t border-stone-200 pt-4">

                                            <button
                                                type="button"
                                                disabled={application.status === "Approved"}
                                                onClick={() =>
                                                    updateStatus(
                                                        "adoption_applications",
                                                        application.id,
                                                        "Approved"
                                                    )
                                                }
                                                className={styles.button}
                                            >
                                                Approve
                                            </button>


                                            <button
                                                type="button"
                                                disabled={application.status === "Rejected"}
                                                onClick={() =>
                                                    updateStatus(
                                                        "adoption_applications",
                                                        application.id,
                                                        "Rejected"
                                                    )
                                                }
                                                className={`${styles.dangerButton}
                                                    disabled:cursor-not-allowed
                                                    disabled:opacity-50`}
                                            >
                                                Reject
                                            </button>

                                        </div>

                                    </article>

                                ))}

                            </div>

                        )}

                    </section>

                )}


                {/* ======================================== */}
                {/* VOLUNTEERS TAB                           */}
                {/* ======================================== */}

                {activeTab === "volunteers" && (

                    <section className={styles.card}>

                        <h2 className="mb-6 text-2xl font-bold text-stone-800">
                            Volunteer Registrations
                        </h2>

                        {volunteers.length === 0 ? (

                            <p className="rounded-xl bg-stone-50
                                p-6 text-center text-stone-500">
                                No volunteer registrations found.
                            </p>

                        ) : (

                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

                                {volunteers.map(volunteer => (

                                    <article
                                        key={volunteer.id}
                                        className={styles.card}
                                    >

                                        <div className="mb-4 flex flex-wrap
                                            items-center justify-between gap-3">

                                            <div className="flex items-center gap-3">

                                                <div className="flex h-12 w-12
                                                    items-center justify-center
                                                    rounded-xl bg-emerald-50">

                                                    <Users className="text-emerald-800" />

                                                </div>

                                                <h3 className="text-lg font-bold text-stone-800">
                                                    {volunteer.full_name}
                                                </h3>

                                            </div>

                                            <span className={`rounded-full px-3 py-1
                                                text-xs font-semibold
                                                ${volunteer.status === "Approved"
                                                    ? "bg-emerald-100 text-emerald-800"
                                                    : volunteer.status === "Rejected"
                                                        ? "bg-red-100 text-red-800"
                                                        : "bg-amber-100 text-amber-800"
                                                }`}>
                                                {volunteer.status}
                                            </span>

                                        </div>


                                        {/* Volunteer Information */}

                                        <div className="space-y-2 text-sm text-stone-600">

                                            <p>
                                                <strong>Email: </strong>
                                                {volunteer.email}
                                            </p>

                                            <p>
                                                <strong>Phone: </strong>
                                                {volunteer.phone}
                                            </p>

                                        </div>


                                        <div className="mt-4 space-y-4
                                            rounded-xl bg-stone-50 p-4">

                                            <div>

                                                <h4 className="font-semibold text-stone-800">
                                                    Availability
                                                </h4>

                                                <p className="mt-1 whitespace-pre-wrap
                                                    text-sm text-stone-600">
                                                    {volunteer.availability || "Not provided"}
                                                </p>

                                            </div>

                                            <div>

                                                <h4 className="font-semibold text-stone-800">
                                                    Experience
                                                </h4>

                                                <p className="mt-1 whitespace-pre-wrap
                                                    text-sm text-stone-600">
                                                    {volunteer.experience || "Not provided"}
                                                </p>

                                            </div>

                                        </div>


                                        {/* Volunteer Action Buttons */}

                                        <div className="mt-6 flex flex-wrap gap-3
                                            border-t border-stone-200 pt-4">

                                            <button
                                                type="button"
                                                disabled={volunteer.status === "Approved"}
                                                onClick={() =>
                                                    updateStatus(
                                                        "volunteers",
                                                        volunteer.id,
                                                        "Approved"
                                                    )
                                                }
                                                className={styles.button}
                                            >
                                                Approve
                                            </button>


                                            <button
                                                type="button"
                                                disabled={volunteer.status === "Rejected"}
                                                onClick={() =>
                                                    updateStatus(
                                                        "volunteers",
                                                        volunteer.id,
                                                        "Rejected"
                                                    )
                                                }
                                                className={`${styles.dangerButton}
                                                    disabled:cursor-not-allowed
                                                    disabled:opacity-50`}
                                            >
                                                Reject
                                            </button>

                                        </div>

                                    </article>

                                ))}

                            </div>

                        )}

                    </section>

                )}


                {/* ======================================== */}
                {/* CONTACT MESSAGES TAB                     */}
                {/* ======================================== */}

                {activeTab === "messages" && (

                    <section className={styles.card}>

                        <h2 className="mb-6 text-2xl font-bold text-stone-800">
                            Contact Messages
                        </h2>

                        {messages.length === 0 ? (

                            <p className="rounded-xl bg-stone-50
                                p-6 text-center text-stone-500">
                                No contact messages found.
                            </p>

                        ) : (

                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

                                {messages.map(message => (

                                    <article
                                        key={message.id}
                                        className={styles.card}
                                    >

                                        {/* Message Header */}

                                        <div className="mb-4 flex flex-wrap
                                            items-center justify-between gap-3">

                                            <div className="flex items-center gap-3">

                                                <Mail
                                                    size={24}
                                                    className="shrink-0 text-emerald-800"
                                                />

                                                <h3 className="text-lg font-bold text-stone-800">
                                                    {message.subject}
                                                </h3>

                                            </div>

                                            <span className={`rounded-full px-3 py-1
                                                text-xs font-semibold
                                                ${message.status === "Resolved"
                                                    ? "bg-emerald-100 text-emerald-800"
                                                    : message.status === "Read"
                                                        ? "bg-stone-100 text-stone-700"
                                                        : "bg-amber-100 text-amber-800"
                                                }`}>
                                                {message.status}
                                            </span>

                                        </div>


                                        {/* Sender Information */}

                                        <div className="space-y-2 text-sm text-stone-600">

                                            <p>
                                                <strong>From: </strong>
                                                {message.full_name}
                                            </p>

                                            <p>
                                                <strong>Email: </strong>
                                                {message.email}
                                            </p>

                                            <p>
                                                <strong>Animal: </strong>
                                                {
                                                    message.animal_id == null
                                                        ? "General inquiry"
                                                        : animals.find(a =>
                                                            String(a.id) ===
                                                            String(message.animal_id)
                                                        )?.name ?? "Removed animal"
                                                }
                                            </p>

                                        </div>


                                        {/* Message Content */}

                                        <div className="mt-4 rounded-xl bg-stone-50 p-4">

                                            <h4 className="mb-2 font-semibold text-stone-800">
                                                Message
                                            </h4>

                                            <p className="whitespace-pre-wrap
                                                break-words text-sm text-stone-600">
                                                {message.message}
                                            </p>

                                        </div>


                                        {/* Message Action Buttons */}

                                        <div className="mt-6 flex flex-wrap gap-3
                                            border-t border-stone-200 pt-4">

                                            <button
                                                type="button"
                                                disabled={
                                                    message.status === "Read" ||
                                                    message.status === "Resolved"
                                                }
                                                onClick={() =>
                                                    updateStatus(
                                                        "contact_messages",
                                                        message.id,
                                                        "Read"
                                                    )
                                                }
                                                className={`${styles.secondaryButton}
                                                    disabled:cursor-not-allowed
                                                    disabled:opacity-50`}
                                            >
                                                Mark as Read
                                            </button>


                                            <button
                                                type="button"
                                                disabled={message.status === "Resolved"}
                                                onClick={() =>
                                                    updateStatus(
                                                        "contact_messages",
                                                        message.id,
                                                        "Resolved"
                                                    )
                                                }
                                                className={styles.button}
                                            >
                                                Resolve
                                            </button>


                                            {message.email && (

                                                <a
                                                    href={`mailto:${message.email}`}
                                                    className={styles.secondaryButton}
                                                >
                                                    Reply
                                                </a>

                                            )}

                                        </div>

                                    </article>

                                ))}

                            </div>

                        )}

                    </section>

                )}

            </div>

        </main>
    );
}


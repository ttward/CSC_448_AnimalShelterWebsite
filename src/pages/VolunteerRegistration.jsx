// Author: Tia Ward
import { useState } from "react";
import { Link } from "react-router-dom";
import { PawPrint, ArrowLeft, CheckCircle } from "lucide-react";
import { supabase } from "../lib/supabase";

export default function VolunteerRegistration() {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    interests: "",
    availability: "",
    experience: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const { error } = await supabase
        .from("volunteer_applications")
        .insert([{
          first_name: formData.first_name.trim(),
          last_name: formData.last_name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim() || null,
          interests: formData.interests,
          availability: formData.availability.trim(),
          experience: formData.experience.trim() || null,
          message: formData.message.trim() || null,
        }]);

      if (error) throw error;

      setSuccess(
        "Your volunteer application has been submitted successfully!"
      );

      setFormData({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        interests: "",
        availability: "",
        experience: "",
        message: "",
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f6f1] p-6 md:p-10">
      <div className="mx-auto max-w-3xl">

        <Link
          to="/dashboard"
          className="mb-6 inline-flex items-center gap-2 font-semibold text-emerald-800"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <section className="rounded-3xl bg-emerald-900 p-8 text-white md:p-10">
          <PawPrint size={38} />

          <h1 className="mt-4 text-3xl font-bold">
            Become a Volunteer
          </h1>

          <p className="mt-3 leading-7 text-emerald-100">
            Make a difference in the lives of animals.
            Join our volunteer community and help us
            give every animal the love and care they deserve.
          </p>
        </section>

        <section className="mt-8 rounded-2xl bg-white p-7 shadow-sm md:p-9">

          <h2 className="text-2xl font-bold text-stone-800">
            Volunteer Application
          </h2>

          <p className="mt-2 text-sm text-stone-500">
            Please complete the form below to register your interest.
          </p>

          {success && (
            <div className="mt-6 flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-800">
              <CheckCircle size={22} />
              <p>{success}</p>
            </div>
          )}

          {error && (
            <div className="mt-6 rounded-xl bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">

            {/* First and Last Name */}
            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-semibold text-stone-700">
                  First Name *
                </label>

                <input
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                  placeholder="First name"
                  className="w-full rounded-xl border border-stone-200 p-3 outline-none focus:border-emerald-700"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-stone-700">
                  Last Name *
                </label>

                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  required
                  placeholder="Last name"
                  className="w-full rounded-xl border border-stone-200 p-3 outline-none focus:border-emerald-700"
                />
              </div>

            </div>

            {/* Email and Phone */}
            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-semibold text-stone-700">
                  Email Address *
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="example@email.com"
                  className="w-full rounded-xl border border-stone-200 p-3 outline-none focus:border-emerald-700"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-stone-700">
                  Phone Number
                </label>

                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Phone number"
                  className="w-full rounded-xl border border-stone-200 p-3 outline-none focus:border-emerald-700"
                />
              </div>

            </div>

            {/* Interests */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-stone-700">
                Volunteer Interests *
              </label>

              <select
                name="interests"
                value={formData.interests}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-stone-200 bg-white p-3 outline-none focus:border-emerald-700"
              >
                <option value="">Select an area</option>
                <option value="Animal Care">Animal Care</option>
                <option value="Dog Walking">Dog Walking</option>
                <option value="Cleaning and Maintenance">
                  Cleaning and Maintenance
                </option>
                <option value="Events and Fundraising">
                  Events and Fundraising
                </option>
                <option value="Administrative Support">
                  Administrative Support
                </option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Availability */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-stone-700">
                Availability *
              </label>

              <textarea
                name="availability"
                value={formData.availability}
                onChange={handleChange}
                required
                rows={3}
                placeholder="Example: Weekends, Monday evenings, or weekday mornings"
                className="w-full rounded-xl border border-stone-200 p-3 outline-none focus:border-emerald-700"
              />
            </div>

            {/* Experience */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-stone-700">
                Previous Experience
              </label>

              <textarea
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                rows={3}
                placeholder="Tell us about previous animal care or volunteer experience."
                className="w-full rounded-xl border border-stone-200 p-3 outline-none focus:border-emerald-700"
              />
            </div>

            {/* Additional Information */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-stone-700">
                Additional Information
              </label>

              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={3}
                placeholder="Anything else you would like us to know?"
                className="w-full rounded-xl border border-stone-200 p-3 outline-none focus:border-emerald-700"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-800 px-6 py-4 font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Submitting..."
                : "Submit Volunteer Application"}
            </button>

          </form>
        </section>
      </div>
    </main>
  );
}

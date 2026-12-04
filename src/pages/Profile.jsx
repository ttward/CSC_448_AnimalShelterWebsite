//Author: Tia Ward
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import {
  PawPrint,
  UserRound,
  Mail,
  Lock,
  ArrowLeft,
  Save,
} from "lucide-react";

export default function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState("");

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    new_password: "",
    confirm_password: "",
  });

  useEffect(() => {
    async function loadProfile() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          navigate("/login", { replace: true });
          return;
        }

        setUser(user);

        const { data: profile, error } = await supabase
          .from("profiles")
          .select("id, first_name, last_name, email")
          .eq("id", user.id)
          .maybeSingle();

        if (error) throw error;

        if (!profile) {
          throw new Error("Your profile could not be found.");
        }

        setForm({
          first_name: profile.first_name || "",
          last_name: profile.last_name || "",
          email: profile.email || user.email || "",
          new_password: "",
          confirm_password: "",
        });

      } catch (error) {
        setFeedback(error.message);
        setFeedbackType("error");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [navigate]);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm(previous => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!user) return;

    setSaving(true);
    setFeedback("");

    try {
      // Validate password fields
      if (form.new_password) {
        if (form.new_password.length < 6) {
          throw new Error(
            "Your new password must contain at least 6 characters."
          );
        }

        if (form.new_password !== form.confirm_password) {
          throw new Error("Your passwords do not match.");
        }
      }

      // Update profile information
      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
        })
        .eq("id", user.id);

      if (profileError) throw profileError;

      // Update authentication email if changed
      if (form.email.trim() !== user.email) {
        const { error: emailError } =
          await supabase.auth.updateUser({
            email: form.email.trim(),
          });

        if (emailError) throw emailError;

        setFeedback(
          "Profile updated. Please check your email to confirm your new email address."
        );
      }

      // Update password if provided
      if (form.new_password) {
        const { error: passwordError } =
          await supabase.auth.updateUser({
            password: form.new_password,
          });

        if (passwordError) throw passwordError;
      }

      // Update user metadata
      const { error: metadataError } =
        await supabase.auth.updateUser({
          data: {
            firstName: form.first_name.trim(),
            lastName: form.last_name.trim(),
          },
        });

      if (metadataError) throw metadataError;

      // Update local state
      setUser(previous => ({
        ...previous,
        user_metadata: {
          ...previous.user_metadata,
          firstName: form.first_name.trim(),
          lastName: form.last_name.trim(),
        },
      }));

      setForm(previous => ({
        ...previous,
        new_password: "",
        confirm_password: "",
      }));

      if (form.email.trim() === user.email) {
        setFeedback("Your profile was updated successfully!");
      }

      setFeedbackType("success");

    } catch (error) {
      setFeedback(error.message);
      setFeedbackType("error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7f6f1]">
        Loading your profile...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f6f1] p-6 md:p-10">
      <div className="mx-auto max-w-3xl">

        {/* Header */}
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 font-semibold text-emerald-800 hover:text-emerald-950"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mb-8 mt-8 flex items-center gap-4">
          <div className="rounded-2xl bg-emerald-800 p-4 text-white">
            <PawPrint size={32} />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-stone-800">
              My Profile
            </h1>

            <p className="mt-1 text-stone-500">
              Manage your account information
            </p>
          </div>
        </div>

        {/* Profile Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-8"
        >

          {/* Personal Information */}
          <section className="rounded-2xl bg-white p-6 shadow-sm md:p-8">

            <div className="mb-6 flex items-center gap-3">
              <UserRound className="text-emerald-800" size={24} />

              <h2 className="text-xl font-bold text-stone-800">
                Personal Information
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              <label className="block text-sm font-semibold text-stone-700">
                First Name

                <input
                  type="text"
                  name="first_name"
                  value={form.first_name}
                  onChange={handleChange}
                  required
                  className="mt-2 w-full rounded-xl border border-stone-300 p-3 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                />
              </label>

              <label className="block text-sm font-semibold text-stone-700">
                Last Name

                <input
                  type="text"
                  name="last_name"
                  value={form.last_name}
                  onChange={handleChange}
                  required
                  className="mt-2 w-full rounded-xl border border-stone-300 p-3 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                />
              </label>

            </div>
          </section>

          {/* Account Information */}
          <section className="rounded-2xl bg-white p-6 shadow-sm md:p-8">

            <div className="mb-6 flex items-center gap-3">
              <Mail className="text-emerald-800" size={24} />

              <h2 className="text-xl font-bold text-stone-800">
                Account Information
              </h2>
            </div>

            <label className="block text-sm font-semibold text-stone-700">
              Email Address

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                className="mt-2 w-full rounded-xl border border-stone-300 p-3 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
              />
            </label>

            <p className="mt-2 text-xs text-stone-500">
              Changing your email may require confirmation through your new email address.
            </p>
          </section>

          {/* Password Information */}
          <section className="rounded-2xl bg-white p-6 shadow-sm md:p-8">

            <div className="mb-6 flex items-center gap-3">
              <Lock className="text-emerald-800" size={24} />

              <h2 className="text-xl font-bold text-stone-800">
                Change Password
              </h2>
            </div>

            <p className="mb-5 text-sm text-stone-500">
              Leave these fields empty if you do not want to change your password.
            </p>

            <div className="space-y-5">

              <label className="block text-sm font-semibold text-stone-700">
                New Password

                <input
                  type="password"
                  name="new_password"
                  value={form.new_password}
                  onChange={handleChange}
                  minLength={6}
                  autoComplete="new-password"
                  className="mt-2 w-full rounded-xl border border-stone-300 p-3 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                  placeholder="Enter new password"
                />
              </label>

              <label className="block text-sm font-semibold text-stone-700">
                Confirm New Password

                <input
                  type="password"
                  name="confirm_password"
                  value={form.confirm_password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  className="mt-2 w-full rounded-xl border border-stone-300 p-3 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                  placeholder="Confirm new password"
                />
              </label>

            </div>
          </section>

          {/* Feedback */}
          {feedback && (
            <div
              role="status"
              className={`rounded-xl p-4 text-sm ${
                feedbackType === "error"
                  ? "bg-red-50 text-red-700"
                  : "bg-emerald-50 text-emerald-800"
              }`}
            >
              {feedback}
            </div>
          )}

          {/* Buttons */}
          <div className="flex flex-wrap gap-4">

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-6 py-3 font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
            >
              <Save size={18} />

              {saving ? "Saving Changes..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="rounded-xl border border-stone-300 bg-white px-6 py-3 font-semibold text-stone-700 hover:bg-stone-50"
            >
              Cancel
            </button>

          </div>

        </form>
      </div>
    </main>
  );
}

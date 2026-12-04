import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { styles } from "../lib/styles";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/profile`,
    });
    setFeedback(error ? error.message : "Check your email for a link to reset your password.");
    setSending(false);
  }

  return (
    <main className={styles.page}>
      <div className="mx-auto max-w-md rounded-3xl bg-white p-8 shadow-sm">
        <h1 className={styles.heading}>Reset password</h1>
        <p className={styles.description}>
          We will email you a link. After opening it, set a new password on your profile page.
        </p>
        <form onSubmit={handleSubmit} className={styles.form}>
          <label className={styles.label}>
            Email
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={styles.input} />
          </label>
          <button type="submit" disabled={sending} className={`${styles.button} w-full`}>
            {sending ? "Sending..." : "Send reset link"}
          </button>
        </form>
        {feedback && <p role="status" className={styles.feedback}>{feedback}</p>}
        <p className="mt-6 text-sm"><Link to="/login" className={styles.link}>Back to log in</Link></p>
      </div>
    </main>
  );
}

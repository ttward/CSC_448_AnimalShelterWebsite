import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { styles } from "../lib/styles";

export default function MyApplications() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [names, setNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          navigate("/login", { replace: true });
          return;
        }

        const { data, error } = await supabase
          .from("adoption_applications")
          .select("*")
          .eq("user_id", user.id);
        if (error) throw error;

        const ids = data.map((a) => a.animal_id);
        if (ids.length) {
          const { data: animals, error: animalError } = await supabase
            .from("animals")
            .select("id, name")
            .in("id", ids);
          if (animalError) throw animalError;
          setNames(Object.fromEntries(animals.map((a) => [a.id, a.name])));
        }

        setApplications(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [navigate]);

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.heading}>My Applications</h1>
        <p className={styles.description}>Track the status of your adoption applications.</p>

        {loading ? (
          <p>Loading applications...</p>
        ) : error ? (
          <p className="text-red-700">{error}</p>
        ) : applications.length === 0 ? (
          <p>
            No applications yet. <Link to="/animals" className={styles.link}>Browse animals</Link>
          </p>
        ) : (
          <ul className="divide-y divide-stone-200">
            {applications.map((application) => (
              <li key={application.id} className="flex items-center justify-between gap-3 py-4">
                <Link to={`/animals/${application.animal_id}`} className={styles.link}>
                  {names[application.animal_id] || "View animal"}
                </Link>
                <span className="rounded-full bg-stone-100 px-3 py-1 text-sm">
                  {application.status || "Submitted"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}

// Author: Rebekah McNeely

export default function MedicalInfo({ animal }) {

    if (!animal) {
        return null;
    }

    function getSpayStatus() {
        if (animal.spayed_neutered === true) {
            return "Yes";
        }

        if (animal.spayed_neutered === false) {
            return "No";
        }

        return "Not recorded";
    }

    return (
        <section className="medical-info">

            <h2>Medical and Care Information</h2>

            <article className="info-card">
                <h3>Vaccinations</h3>
                <p>
                    {animal.vaccinations ||
                        "Vaccination information not recorded."}
                </p>
            </article>

            <article className="info-card">
                <h3>Spayed / Neutered</h3>
                <p>{getSpayStatus()}</p>
            </article>

            <article className="info-card">
                <h3>Dietary Needs</h3>
                <p>
                    {animal.dietary_needs ||
                        "Dietary information not recorded."}
                </p>
            </article>

            <article className="info-card">
                <h3>Behavioral Information</h3>
                <p>
                    {animal.behavior ||
                        "Behavioral information not recorded."}
                </p>
            </article>

            <article className="info-card">
                <h3>Special Care Requirements</h3>
                <p>
                    {animal.special_care ||
                        "Special care information not recorded."}
                </p>
            </article>

        </section>
    );
}

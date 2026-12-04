// Author: Tia Ward
import { Link } from "react-router-dom";
import {
  PawPrint,
  ArrowLeft,
  Heart,
  Dog,
  CalendarDays,
  Clock,
  Users,
  HandHeart,
} from "lucide-react";

const opportunities = [
  {
    title: "Animal Care Assistant",
    description:
      "Help care for shelter animals by providing food, fresh water, cleaning living spaces, and giving animals attention.",
    schedule: "Flexible shifts",
    commitment: "2-4 hours per week",
    icon: Heart,
  },
  {
    title: "Dog Walker",
    description:
      "Take shelter dogs on walks, provide exercise, and help them become more comfortable around people.",
    schedule: "Mornings and afternoons",
    commitment: "2 hours per week",
    icon: Dog,
  },
  {
    title: "Shelter Maintenance",
    description:
      "Help keep the shelter clean, organized, and safe for the animals and staff.",
    schedule: "Weekdays and weekends",
    commitment: "Flexible shifts",
    icon: PawPrint,
  },
  {
    title: "Events and Fundraising",
    description:
      "Help organize adoption events, fundraising activities, and community outreach programs.",
    schedule: "Scheduled events",
    commitment: "As needed",
    icon: Users,
  },
  {
    title: "Administrative Support",
    description:
      "Assist shelter staff with organizing records, answering inquiries, and supporting daily operations.",
    schedule: "Weekday availability",
    commitment: "2-3 hours per week",
    icon: CalendarDays,
  },
  {
    title: "Animal Socialization",
    description:
      "Spend quality time with shelter animals through play, interaction, and companionship to help prepare them for adoption.",
    schedule: "Flexible shifts",
    commitment: "2 hours per week",
    icon: HandHeart,
  },
];

export default function VolunteerOpportunities() {
  return (
    <main className="min-h-screen bg-[#f7f6f1] p-6 md:p-10">
      <div className="mx-auto max-w-6xl">

        {/* Back Button */}
        <Link
          to="/dashboard"
          className="mb-6 inline-flex items-center gap-2 font-semibold text-emerald-800"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        {/* Header */}
        <section className="rounded-3xl bg-emerald-900 p-8 text-white shadow-sm md:p-12">
          <PawPrint size={42} />

          <h1 className="mt-5 text-3xl font-bold md:text-4xl">
            Volunteer Opportunities
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-emerald-100">
            Make a difference in the lives of animals.
            Whether you enjoy walking dogs, caring for animals,
            or helping behind the scenes, there is a place for you
            in our volunteer community.
          </p>

          <Link
            to="/volunteer-registration"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold !text-emerald-900 transition hover:bg-emerald-50"
          >
            Register as a Volunteer
            <ArrowLeft className="rotate-180" size={18} />
          </Link>
        </section>

        {/* Introduction */}
        <section className="mb-7 mt-10">
          <h2 className="text-2xl font-bold text-stone-800">
            Find Your Volunteer Role
          </h2>

          <p className="mt-2 text-stone-600">
            Explore the opportunities below and find a way
            to help animals in need.
          </p>
        </section>

        {/* Opportunities */}
        <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {opportunities.map((opportunity) => {
            const Icon = opportunity.icon;

            return (
              <article
                key={opportunity.title}
                className="flex flex-col rounded-2xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                  <Icon size={25} />
                </div>

                <h3 className="text-xl font-bold text-stone-800">
                  {opportunity.title}
                </h3>

                <p className="mt-3 flex-grow leading-6 text-stone-600">
                  {opportunity.description}
                </p>

                <div className="mt-6 space-y-3 border-t border-stone-100 pt-5">

                  <div className="flex items-center gap-2 text-sm text-stone-600">
                    <CalendarDays size={17} className="text-emerald-800" />
                    {opportunity.schedule}
                  </div>

                  <div className="flex items-center gap-2 text-sm text-stone-600">
                    <Clock size={17} className="text-emerald-800" />
                    {opportunity.commitment}
                  </div>

                </div>

                <Link
                  to="/volunteer-registration"
                  className="mt-6 block rounded-xl bg-emerald-800 px-4 py-3 text-center font-semibold text-white transition hover:bg-emerald-900"
                >
                  Apply to Volunteer
                </Link>

              </article>
            );
          })}

        </section>

        {/* Closing Section */}
        <section className="mt-10 rounded-2xl bg-emerald-50 p-8 text-center">

          <PawPrint
            size={36}
            className="mx-auto text-emerald-800"
          />

          <h2 className="mt-4 text-2xl font-bold text-stone-800">
            Every Helping Hand Matters
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-stone-600">
            Your time, kindness, and dedication can help
            animals find the loving homes they deserve.
          </p>

          <Link
            to="/volunteer-registration"
            className="mt-6 inline-flex rounded-xl bg-emerald-800 px-6 py-3 font-semibold text-white hover:bg-emerald-900"
          >
            Join Our Volunteer Team
          </Link>

        </section>

      </div>
    </main>
  );
}

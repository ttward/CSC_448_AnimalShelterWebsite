import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdoptionApplication from "./pages/AdoptionApplication.jsx";
import MedicalInfo from "./pages/MedicalInfo.jsx";
import Contact from "./pages/Contact.jsx";
import Profile from "./pages/Profile.jsx";
import Animals from "./pages/Animals.jsx";
import AnimalDetails from "./pages/AnimalDetails.jsx";
import Favorites from "./pages/Favorites.jsx";
import MyApplications from "./pages/MyApplications.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import NavBar from "./components/NavBar.jsx";
import VolunteerRegistration from "./pages/VolunteerRegistration.jsx";
import VolunteerOpportunities from "./pages/VolunteerOpportunities.jsx";

function App() {
  return (
    <BrowserRouter>
      <NavBar />
      <Routes>
        {/* Public pages */}
        <Route path="/" element={<Navigate to="/animals" replace />} />
        <Route path="/animals" element={<Animals />} />
        <Route path="/animals/:id" element={<AnimalDetails />} />
        <Route path="/medical/:animalId" element={<MedicalInfo />} />
        <Route path="/contact" element={<Contact />} />

        {/* Volunteer Pages */}
        <Route path="/volunteer-registration" element={<VolunteerRegistration />} />
        <Route path="/volunteer-opportunities" element={<VolunteerOpportunities />} />

        {/* Authentication */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* User pages */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/adopt" element={<AdoptionApplication />} />
        <Route path="/adopt/:animalId" element={<AdoptionApplication />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/my-applications" element={<MyApplications />} />

        {/* Admin */}
        <Route path="/admin" element={<AdminDashboard />} />

        {/* Unknown pages */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

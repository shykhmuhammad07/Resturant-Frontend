// App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "../Context/authContext";
import Navbar from "../Components/Navbar";
import Home from "../Pages/Home";
import Login from "../Pages/Login";
import Signup from "../Pages/Signup";
import Restaurants from "../Pages/Restaurants";
import RestaurantDetails from "../Pages/RestaurantDetails";

// User Routes
import UserDashboard from "../Pages/User/Dashboard";
import UserBookings from "../Pages/User/UserBookings";
import UserReviews from "../Pages/User/UserReviews";

// Admin Routes
import AdminDashboard from "../Pages/Admin/AdminDashboard";
import ManageRestaurants from "../Pages/Admin/ManageRestaurants";
import CreateRestaurant from "../Pages/Admin/CreateRestaurant";
import EditRestaurant from "../Pages/Admin/EditRestaurant";
import ManageTables from "../Pages/Admin/ManageTables";
import ManageBookings from "../Pages/Admin/ManageBookings";
import ManageUsers from "../Pages/Admin/ManageUsers";

// Protected Route Components
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" />;
  }

  return children;
};

function AppRouter() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/restaurants" element={<Restaurants />} />
          <Route path="/restaurant/:id" element={<RestaurantDetails />} />

          {/* User Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["user"]}>
                <UserDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute allowedRoles={["user"]}>
                <UserBookings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-reviews"
            element={
              <ProtectedRoute allowedRoles={["user"]}>
                <UserReviews />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/restaurants"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <ManageRestaurants />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/restaurants/create"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <CreateRestaurant />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/restaurants/edit/:id"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <EditRestaurant />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/restaurants/:restaurantId/tables"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <ManageTables />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <ManageBookings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users/edit"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <ManageUsers />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default AppRouter;
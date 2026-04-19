// pages/admin/Dashboard.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  Hotel,
  Calendar,
  Users,
  Star,
  TrendingUp,
  PlusCircle,
  Clock,
  DollarSign,
  MapPin,
  Table,
  MessageCircle,
  CheckCircle,
  XCircle,
  Eye,
  Edit,
  Trash2,
  AlertCircle,
} from "lucide-react";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalRestaurants: 0,
    totalBookings: 0,
    totalUsers: 0,
    totalReviews: 0,
    todayBookings: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch stats from admin stats endpoint
      const statsRes = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/admin/stats`,
        {
          withCredentials: true,
        },
      );

      // Fetch recent bookings from admin bookings endpoint
      const bookingsRes = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/admin/bookings`,
        {
          withCredentials: true,
        },
      );

      // Fetch recent users from admin users endpoint
      const usersRes = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/admin/users`,
        {
          withCredentials: true,
        },
      );

      // Set stats
      setStats({
        totalRestaurants: statsRes.data.stats?.totalRestaurants || 0,
        totalBookings: statsRes.data.stats?.totalBookings || 0,
        totalUsers: statsRes.data.stats?.totalUsers || 0,
        totalReviews: statsRes.data.stats?.totalReviews || 0,
        todayBookings: statsRes.data.stats?.todayBookings || 0,
      });

      // Set recent bookings (first 5)
      setRecentBookings(bookingsRes.data.slice(0, 5));

      // Set recent users (first 5)
      setRecentUsers(usersRes.data.slice(0, 5));
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setError(
        error.response?.data?.message || "Failed to load dashboard data",
      );
    } finally {
      setLoading(false);
    }
  };

  // Calculate derived stats
  const completedBookings = recentBookings.filter(
    (b) => b.status === "completed",
  ).length;
  const cancelledBookings = recentBookings.filter(
    (b) => b.status === "cancelled",
  ).length;
  const activeBookings = recentBookings.filter(
    (b) => b.status === "booked",
  ).length;

  // Get status badge color
  const getStatusBadge = (status) => {
    switch (status) {
      case "booked":
        return "bg-green-100 text-green-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      case "completed":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
        <div className="flex items-center">
          <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="mt-2 text-sm text-red-600 hover:text-red-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Manage your restaurants, bookings, and users
          </p>
        </div>
        <Link
          to="/admin/restaurants/create"
          className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 flex items-center"
        >
          <PlusCircle className="h-5 w-5 mr-2" />
          Add New Restaurant
        </Link>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Restaurants</p>
              <h3 className="text-3xl font-bold mt-1">
                {stats.totalRestaurants}
              </h3>
            </div>
            <div className="bg-orange-100 p-3 rounded-lg">
              <Hotel className="h-6 w-6 text-orange-500" />
            </div>
          </div>
          <Link
            to="/admin/restaurants"
            className="text-sm text-orange-500 hover:text-orange-600 mt-4 inline-block"
          >
            View all restaurants →
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Bookings</p>
              <h3 className="text-3xl font-bold mt-1">{stats.totalBookings}</h3>
              <p className="text-sm text-green-600 mt-1">
                +{stats.todayBookings} today
              </p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <Calendar className="h-6 w-6 text-blue-500" />
            </div>
          </div>
          <Link
            to="/admin/bookings"
            className="text-sm text-orange-500 hover:text-orange-600 mt-4 inline-block"
          >
            View all bookings →
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Users</p>
              <h3 className="text-3xl font-bold mt-1">{stats.totalUsers}</h3>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <Users className="h-6 w-6 text-green-500" />
            </div>
          </div>
          <Link
            to="/admin/users"
            className="text-sm text-orange-500 hover:text-orange-600 mt-4 inline-block"
          >
            Manage users →
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Reviews</p>
              <h3 className="text-3xl font-bold mt-1">{stats.totalReviews}</h3>
            </div>
            <div className="bg-yellow-100 p-3 rounded-lg">
              <Star className="h-6 w-6 text-yellow-500" />
            </div>
          </div>
          <Link
            to="/admin/reviews"
            className="text-sm text-orange-500 hover:text-orange-600 mt-4 inline-block"
          >
            View all reviews →
          </Link>
        </div>
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg shadow-md p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-600 text-sm">Active Bookings</p>
              <h3 className="text-2xl font-bold text-green-700">
                {activeBookings}
              </h3>
            </div>
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg shadow-md p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-600 text-sm">Completed Bookings</p>
              <h3 className="text-2xl font-bold text-blue-700">
                {completedBookings}
              </h3>
            </div>
            <CheckCircle className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-red-50 to-red-100 rounded-lg shadow-md p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-600 text-sm">Cancelled Bookings</p>
              <h3 className="text-2xl font-bold text-red-700">
                {cancelledBookings}
              </h3>
            </div>
            <XCircle className="h-8 w-8 text-red-500" />
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Bookings */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-6 border-b">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Recent Bookings</h2>
              <Link
                to="/admin/bookings"
                className="text-sm text-orange-500 hover:text-orange-600"
              >
                View all
              </Link>
            </div>
          </div>

          <div className="divide-y">
            {recentBookings.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                No bookings found
              </div>
            ) : (
              recentBookings.map((booking) => (
                <div key={booking._id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-gray-900">
                          {booking.user?.username || "Guest"}
                        </p>
                        <span
                          className={`px-2 py-0.5 text-xs rounded-full ${getStatusBadge(booking.status)}`}
                        >
                          {booking.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        {booking.restaurant?.name}
                      </p>
                      <div className="flex items-center mt-1 text-xs text-gray-500">
                        <Calendar className="h-3 w-3 mr-1" />
                        {booking.date}
                        <Clock className="h-3 w-3 ml-2 mr-1" />
                        {booking.time}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          (window.location.href = `/admin/bookings/${booking._id}`)
                        }
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Users */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-6 border-b">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Recent Users</h2>
              <Link
                to="/admin/users"
                className="text-sm text-orange-500 hover:text-orange-600"
              >
                View all
              </Link>
            </div>
          </div>

          <div className="divide-y">
            {recentUsers.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                No users found
              </div>
            ) : (
              recentUsers.map((user) => (
                <div key={user._id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-orange-100 rounded-full flex items-center justify-center">
                        <span className="text-orange-600 font-semibold">
                          {user.username?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900">
                            {user.username}
                          </p>
                          <span
                            className={`px-2 py-0.5 text-xs rounded-full ${
                              user.role === "admin"
                                ? "bg-purple-100 text-purple-700"
                                : "bg-blue-100 text-blue-700"
                            }`}
                          >
                            {user.role}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">{user.email}</p>
                        <div className="flex items-center gap-3 mt-1 text-xs">
                          <span className="text-gray-500">
                            📅 {new Date(user.createdAt).toLocaleDateString()}
                          </span>
                          <span className="text-blue-600">
                            📖 {user.stats?.totalBookings || 0} bookings
                          </span>
                          <span className="text-yellow-600">
                            ⭐ {user.stats?.totalReviews || 0} reviews
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        to={`/admin/users/edit`}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <Link
                        to={`/admin/users/edit`}
                        className="p-1 text-green-600 hover:bg-green-50 rounded"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/admin/restaurants/create"
            className="p-4 border rounded-lg hover:border-orange-500 hover:bg-orange-50 transition text-center"
          >
            <PlusCircle className="h-6 w-6 text-orange-500 mx-auto mb-2" />
            <h3 className="font-semibold">Add Restaurant</h3>
            <p className="text-xs text-gray-600">Create a new restaurant</p>
          </Link>

          <Link
            to="/admin/restaurants"
            className="p-4 border rounded-lg hover:border-orange-500 hover:bg-orange-50 transition text-center"
          >
            <Hotel className="h-6 w-6 text-orange-500 mx-auto mb-2" />
            <h3 className="font-semibold">Manage Restaurants</h3>
            <p className="text-xs text-gray-600">Edit or delete restaurants</p>
          </Link>

          <Link
            to="/admin/bookings"
            className="p-4 border rounded-lg hover:border-orange-500 hover:bg-orange-50 transition text-center"
          >
            <Calendar className="h-6 w-6 text-orange-500 mx-auto mb-2" />
            <h3 className="font-semibold">Manage Bookings</h3>
            <p className="text-xs text-gray-600">View and update bookings</p>
          </Link>

          <Link
            to="/admin/users/edit"
            className="p-4 border rounded-lg hover:border-orange-500 hover:bg-orange-50 transition text-center"
          >
            <Users className="h-6 w-6 text-orange-500 mx-auto mb-2" />
            <h3 className="font-semibold">Manage Users</h3>
            <p className="text-xs text-gray-600">View user activity</p>
          </Link>
        </div>
      </div>

      {/* System Info */}
      <div className="bg-gray-50 rounded-lg p-4 text-center text-sm text-gray-500">
        <p>
          System running smoothly | Last updated: {new Date().toLocaleString()}
        </p>
      </div>
    </div>
  );
};

export default AdminDashboard;
  
// pages/user/Dashboard.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../Context/authContext";
import axios from "axios";
import { Calendar, Clock, Users, Star, TrendingUp, Heart } from "lucide-react";

const UserDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalBookings: 0,
    upcomingBookings: 0,
    totalReviews: 0,
    favoriteRestaurants: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const [bookingsRes, reviewsRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/bookings/my-bookings`, {
          withCredentials: true,
        }),
        axios.get(`${BACKEND_URL}/api/reviews/my-reviews`, {
          withCredentials: true,
        }),
      ]);

      const today = new Date();
      const upcoming = bookingsRes.data.filter(
        (b) => new Date(b.date) >= today && b.status === "booked",
      ).length;

      setStats({
        totalBookings: bookingsRes.data.length,
        upcomingBookings: upcoming,
        totalReviews: reviewsRes.data.length,
        favoriteRestaurants: 3, // This would come from a favorites endpoint
      });

      setRecentBookings(bookingsRes.data.slice(0, 3));
      setRecentReviews(reviewsRes.data.slice(0, 3));
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg shadow-md p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, {user?.username}!
        </h1>
        <p className="text-orange-100">
          Ready to discover your next dining experience?
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Bookings</p>
              <h3 className="text-3xl font-bold mt-1">{stats.totalBookings}</h3>
            </div>
            <div className="bg-orange-100 p-3 rounded-lg">
              <Calendar className="h-6 w-6 text-orange-500" />
            </div>
          </div>
          <Link
            to="/my-bookings"
            className="text-sm text-orange-500 hover:text-orange-600 mt-4 block"
          >
            View all bookings →
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Upcoming</p>
              <h3 className="text-3xl font-bold mt-1 text-green-600">
                {stats.upcomingBookings}
              </h3>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-500" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Reviews Written</p>
              <h3 className="text-3xl font-bold mt-1">{stats.totalReviews}</h3>
            </div>
            <div className="bg-yellow-100 p-3 rounded-lg">
              <Star className="h-6 w-6 text-yellow-500" />
            </div>
          </div>
          <Link
            to="/my-reviews"
            className="text-sm text-orange-500 hover:text-orange-600 mt-4 block"
          >
            View all reviews →
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Favorites</p>
              <h3 className="text-3xl font-bold mt-1">
                {stats.favoriteRestaurants}
              </h3>
            </div>
            <div className="bg-red-100 p-3 rounded-lg">
              <Heart className="h-6 w-6 text-red-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Bookings */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Recent Bookings</h2>
            <Link
              to="/my-bookings"
              className="text-sm text-orange-500 hover:text-orange-600"
            >
              View all
            </Link>
          </div>

          {recentBookings.length > 0 ? (
            <div className="space-y-4">
              {recentBookings.map((booking) => (
                <div
                  key={booking._id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium">{booking.restaurant?.name}</p>
                    <div className="flex items-center mt-1 text-sm text-gray-600">
                      <Calendar className="h-3 w-3 mr-1" />
                      {booking.date}
                      <Clock className="h-3 w-3 ml-2 mr-1" />
                      {booking.time}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      new Date(booking.date) >= new Date()
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {new Date(booking.date) >= new Date() ? "Upcoming" : "Past"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">No bookings yet</p>
              <Link
                to="/restaurants"
                className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600"
              >
                Book a Table
              </Link>
            </div>
          )}
        </div>

        {/* Recent Reviews */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Recent Reviews</h2>
            <Link
              to="/my-reviews"
              className="text-sm text-orange-500 hover:text-orange-600"
            >
              View all
            </Link>
          </div>

          {recentReviews.length > 0 ? (
            <div className="space-y-4">
              {recentReviews.map((review) => (
                <div key={review._id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium">{review.restaurant?.name}</p>
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < review.rating
                              ? "text-yellow-400 fill-current"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {review.comment}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No reviews yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/restaurants"
            className="p-4 border rounded-lg hover:border-orange-500 hover:bg-orange-50 transition text-center"
          >
            <Calendar className="h-6 w-6 text-orange-500 mx-auto mb-2" />
            <h3 className="font-semibold">Book a Table</h3>
            <p className="text-sm text-gray-600">Find and book restaurants</p>
          </Link>

          <Link
            to="/my-bookings"
            className="p-4 border rounded-lg hover:border-orange-500 hover:bg-orange-50 transition text-center"
          >
            <Clock className="h-6 w-6 text-orange-500 mx-auto mb-2" />
            <h3 className="font-semibold">View Schedule</h3>
            <p className="text-sm text-gray-600">
              Check your upcoming bookings
            </p>
          </Link>

          <Link
            to="/restaurants"
            className="p-4 border rounded-lg hover:border-orange-500 hover:bg-orange-50 transition text-center"
          >
            <Heart className="h-6 w-6 text-orange-500 mx-auto mb-2" />
            <h3 className="font-semibold">Discover</h3>
            <p className="text-sm text-gray-600">
              Find new favorite restaurants
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;

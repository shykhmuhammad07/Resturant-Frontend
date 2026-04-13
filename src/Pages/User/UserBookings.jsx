// pages/user/Bookings.jsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../../Context/authContext";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  Calendar,
  Clock,
  Users,
  MapPin,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  AlertCircle,
  CheckCircle,
  XCircle,
} from "lucide-react";

const UserBookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all"); // all, upcoming, past, cancelled
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [showFilters, setShowFilters] = useState(false);
  const itemsPerPage = 5;

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${BACKEND_URL}/api/bookings/my-bookings`,
        {
          withCredentials: true,
        },
      );
      setBookings(response.data);
      setError("");
    } catch (error) {
      console.error("Error fetching bookings:", error);
      setError("Failed to load bookings. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  const isUpComingBooking = (booking) => {
    const now = new Date();

    // Split time
    let [hours, minutes] = booking.time.split(":");

    // Handle AM/PM if present
    if (booking.time.includes("PM") && hours !== "12") {
      hours = parseInt(hours) + 12;
    }
    if (booking.time.includes("AM") && hours === "12") {
      hours = "00";
    }

    // Clean minutes (remove AM/PM)
    minutes = minutes.replace(/[^0-9]/g, "");

    // Create proper date
    const bookingDate = new Date(booking.date);
    bookingDate.setHours(hours, minutes, 0);

    return booking.status === "booked" && bookingDate >= now;
  };

  const cancelBooking = async (bookingId) => {
    try {
      await axios.put(
        `${BACKEND_URL}/api/bookings/${bookingId}/cancel`,
        {},
        { withCredentials: true },
      );

      // Update local state
      setBookings(
        bookings.map((b) =>
          b._id === bookingId ? { ...b, status: "cancelled" } : b,
        ),
      );

      setShowCancelModal(false);
      setSelectedBooking(null);
    } catch (error) {
      console.error("Error cancelling booking:", error);
      setError("Failed to cancel booking. Please try again.");
    }
  };

  const getFilteredBookings = () => {
    let filtered = [...bookings];

    // Filter by status
    if (filter !== "all") {
      filtered = filtered.filter((booking) => booking.status === filter);
    }

    // Filter by search term (restaurant name)
    if (searchTerm) {
      filtered = filtered.filter((booking) =>
        booking.restaurant?.name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()),
      );
    }

    // Filter by date range
    if (dateRange.start) {
      filtered = filtered.filter((booking) => booking.date >= dateRange.start);
    }
    if (dateRange.end) {
      filtered = filtered.filter((booking) => booking.date <= dateRange.end);
    }

    return filtered;
  };

  const filteredBookings = getFilteredBookings();
  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);
  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const getStatusBadge = (status, date) => {
    const today = new Date();
    const bookingDate = new Date(date);

    if (status === "cancelled") {
      return {
        color: "bg-red-100 text-red-700",
        icon: XCircle,
        text: "Cancelled",
      };
    } else if (bookingDate < today) {
      return {
        color: "bg-gray-100 text-gray-700",
        icon: CheckCircle,
        text: "Completed",
      };
    } else {
      return {
        color: "bg-green-100 text-green-700",
        icon: Calendar,
        text: "Upcoming",
      };
    }
  };

  const downloadBookingPDF = (booking) => {
    // In a real app, you'd generate a PDF
    // For now, create a text version
    const content = `
      BOOKING CONFIRMATION
      -------------------
      Booking ID: ${booking._id}
      Restaurant: ${booking.restaurant?.name}
      Address: ${booking.restaurant?.address}
      Date: ${new Date(booking.date).toLocaleDateString()}
      Time: ${booking.time}
      Table: ${booking.table?.tableNumber}
      Seats: ${booking.table?.seats}
      Status: ${booking.status}
      Booked by: ${user?.username}
      Email: ${user?.email}
    `;

    const blob = new Blob([content], { type: "text/plain" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `booking-${booking._id}.txt`;
    a.click();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">My Bookings</h1>
        <p className="text-gray-600">Manage your table reservations</p>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-md">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-md p-4">
          <p className="text-sm text-gray-500">Total Bookings</p>
          <p className="text-2xl font-bold">{bookings.length}</p>
        </div>
        <div className="bg-green-50 rounded-lg shadow-md p-4">
          <p className="text-sm text-green-600">Upcoming</p>
          <p className="text-2xl font-bold text-green-700">
            {
              bookings.filter(
                (b) => new Date(b.date) >= new Date() && b.status === "booked",
              ).length
            }
          </p>
        </div>
        <div className="bg-gray-50 rounded-lg shadow-md p-4">
          <p className="text-sm text-gray-600">Completed</p>
          <p className="text-2xl font-bold text-gray-700">
            {
              bookings.filter(
                (b) => new Date(b.date) < new Date() && b.status === "booked",
              ).length
            }
          </p>
        </div>
        <div className="bg-red-50 rounded-lg shadow-md p-4">
          <p className="text-sm text-red-600">Cancelled</p>
          <p className="text-2xl font-bold text-red-700">
            {bookings.filter((b) => b.status === "cancelled").length}
          </p>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by restaurant name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2 border rounded-lg hover:bg-gray-50 flex items-center"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </button>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">All Bookings</option>
              <option value="booked">Active</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                From Date
              </label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) =>
                  setDateRange({ ...dateRange, start: e.target.value })
                }
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                To Date
              </label>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) =>
                  setDateRange({ ...dateRange, end: e.target.value })
                }
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>
        )}
      </div>

      {/* Bookings List */}
      {paginatedBookings.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No bookings found
          </h3>
          <p className="text-gray-500 mb-6">
            {filter !== "all" || searchTerm || dateRange.start || dateRange.end
              ? "Try adjusting your filters"
              : "You haven't made any bookings yet"}
          </p>
          <Link
            to="/restaurants"
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 inline-flex items-center"
          >
            Browse Restaurants
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {paginatedBookings.map((booking) => {
            const status = getStatusBadge(booking.status, booking.date);
            const StatusIcon = status.icon;

            return (
              <div
                key={booking._id}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition"
              >
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex-1">
                      {/* Restaurant Info */}
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-semibold mb-1">
                            {booking.restaurant?.name || "Restaurant Name"}
                          </h3>
                          <div className="flex items-center text-gray-600">
                            <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
                            <span className="text-sm">
                              {booking.restaurant?.address || "Address"}
                            </span>
                          </div>
                        </div>
                        <span
                          className={`px-3 py-1 text-sm rounded-full flex items-center ${status.color}`}
                        >
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {status.text}
                        </span>
                      </div>

                      {/* Booking Details Grid */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                        <div className="flex items-center">
                          <Calendar className="h-5 w-5 text-gray-400 mr-2" />
                          <div>
                            <p className="text-xs text-gray-500">Date</p>
                            <p className="font-medium">
                              {new Date(booking.date).toLocaleDateString(
                                "en-US",
                                {
                                  weekday: "short",
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                },
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center">
                          <Clock className="h-5 w-5 text-gray-400 mr-2" />
                          <div>
                            <p className="text-xs text-gray-500">Time</p>
                            <p className="font-medium">{booking.time}</p>
                          </div>
                        </div>

                        <div className="flex items-center">
                          <Users className="h-5 w-5 text-gray-400 mr-2" />
                          <div>
                            <p className="text-xs text-gray-500">Table</p>
                            <p className="font-medium">
                              Table {booking.table?.tableNumber} (
                              {booking.table?.seats} seats)
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center">
                          <div>
                            <p className="text-xs text-gray-500">Booking ID</p>
                            <p className="font-medium text-sm font-mono">
                              {booking._id.slice(-8).toUpperCase()}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Booked By Info */}
                      <div className="mt-4 pt-4 border-t text-sm text-gray-500">
                        Booked by: {booking.user?.username} •{" "}
                        {booking.user?.email}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex lg:flex-col lg:ml-4 mt-4 lg:mt-0 space-x-2 lg:space-x-0 lg:space-y-2">
                      <button
                        onClick={() => {
                          setSelectedBooking(booking);
                          setShowDetailsModal(true);
                        }}
                        className="flex-1 lg:flex-none px-4 py-2 border border-blue-500 text-blue-500 rounded-lg hover:bg-blue-50 flex items-center justify-center"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Details
                      </button>

                      <button
                        onClick={() => downloadBookingPDF(booking)}
                        className="flex-1 lg:flex-none px-4 py-2 border border-gray-500 text-gray-500 rounded-lg hover:bg-gray-50 flex items-center justify-center"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        PDF
                      </button>

                      {isUpComingBooking(booking) && (
                        <button
                          onClick={() => {
                            setSelectedBooking(booking);
                            setShowCancelModal(true);
                          }}
                          className="flex-1 lg:flex-none px-4 py-2 border border-red-500 text-red-500 rounded-lg hover:bg-red-50 flex items-center justify-center"
                        >
                          <X className="h-4 w-4 mr-2" />
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center space-x-2 mt-6">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i + 1}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`px-4 py-2 rounded-lg ${
                    currentPage === i + 1
                      ? "bg-orange-500 text-white"
                      : "border hover:bg-gray-50"
                  }`}
                >
                  {i + 1}
                </button>
              ))}

              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="p-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {showCancelModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">Cancel Booking</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to cancel your booking at{" "}
              <span className="font-semibold">
                {selectedBooking.restaurant?.name}
              </span>
              ?
              <br />
              <span className="text-sm mt-2 block">
                Date: {new Date(selectedBooking.date).toLocaleDateString()}
                <br />
                Time: {selectedBooking.time}
                <br />
                Table: {selectedBooking.table?.tableNumber}
              </span>
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => cancelBooking(selectedBooking._id)}
                className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600"
              >
                Yes, Cancel
              </button>
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setSelectedBooking(null);
                }}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
              >
                No, Keep it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Booking Details Modal */}
      {showDetailsModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Booking Details</h3>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  setSelectedBooking(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Restaurant Info */}
              <div className="bg-orange-50 p-4 rounded-lg">
                <h4 className="font-semibold text-orange-800 mb-2">
                  Restaurant Information
                </h4>
                <p className="text-orange-700">
                  Name: {selectedBooking.restaurant?.name}
                </p>
                <p className="text-orange-700">
                  Address: {selectedBooking.restaurant?.address}
                </p>
              </div>

              {/* Booking Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Booking ID</p>
                  <p className="font-mono text-sm">{selectedBooking._id}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Status</p>
                  <span
                    className={`inline-block px-2 py-1 text-xs rounded-full ${
                      selectedBooking.status === "booked"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {selectedBooking.status}
                  </span>
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Date</p>
                  <p className="font-medium">
                    {new Date(selectedBooking.date).toLocaleDateString()}
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Time</p>
                  <p className="font-medium">{selectedBooking.time}</p>
                </div>
              </div>

              {/* Table Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Table Number</p>
                  <p className="font-medium">
                    {selectedBooking.table?.tableNumber}
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Seats</p>
                  <p className="font-medium">{selectedBooking.table?.seats}</p>
                </div>
              </div>

              {/* User Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Booked By</h4>
                <p>Username: {selectedBooking.user?.username}</p>
                <p>Email: {selectedBooking.user?.email}</p>
              </div>

              {/* Timestamps */}
              <div className="text-xs text-gray-400 border-t pt-4">
                <p>
                  Created:{" "}
                  {new Date(selectedBooking.createdAt).toLocaleString()}
                </p>
                <p>
                  Last Updated:{" "}
                  {new Date(selectedBooking.updatedAt).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => downloadBookingPDF(selectedBooking)}
                className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center"
              >
                <Download className="h-4 w-4 mr-2" />
                Download Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserBookings;

// pages/RestaurantDetails.jsx
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../Context/authContext";
import {
  Star,
  MapPin,
  Calendar,
  Clock,
  Users,
  MessageCircle,
} from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const RestaurantDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState(null);
  // const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState("");
  const [availableTables, setAvailableTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [bookingStep, setBookingStep] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [message, setMessage] = useState({ type: "", text: "" });

  const timeSlots = [
    "12:00 PM",
    "1:00 PM",
    "2:00 PM",
    "7:00 PM",
    "8:00 PM",
    "9:00 PM",
  ];

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

  useEffect(() => {
    fetchRestaurantDetails();
  }, [id]);

  const fetchRestaurantDetails = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/restaurants/${id}`);
      setRestaurant(response.data.restaurant);
    } catch (error) {
      console.error("Error fetching restaurant:", error);
    } finally {
      setLoading(false);
    }
  };

  const checkAvailability = async () => {
    try {
      const dateStr = selectedDate.toISOString().split("T")[0];
      const response = await axios.post(
        `${BACKEND_URL}/api/bookings/${restaurant._id}/check-availability`,
        { date: dateStr, time: selectedTime },
        { withCredentials: true },
      );
      setAvailableTables(response.data);
      setBookingStep(2);
    } catch {
      setMessage({ type: "error", text: "Error checking availability" });
    }
  };

  const bookTable = async () => {
    if (!user) {
      setMessage({ type: "error", text: "Please login to book a table" });
      return;
    }

    try {
      const dateStr = selectedDate.toISOString().split("T")[0];
      await axios.post(
        `${BACKEND_URL}/api/bookings/${restaurant._id}/book`,
        {
          tableId: selectedTable._id,
          date: dateStr,
          time: selectedTime,
        },
        { withCredentials: true },
      );
      console.log("Table booked successfully!", selectedTable);
      setMessage({ type: "success", text: "Table booked successfully!" });
      setBookingStep(1);
      setSelectedTable(null);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Booking failed",
      });
    }
  };

  const submitReview = async () => {
    if (!user) {
      setMessage({ type: "error", text: "Please login to review" });
      return;
    }

    try {
      const response = await axios.post(
        `${BACKEND_URL}/api/reviews/${restaurant._id}/addReview`,
        {
          ...reviewForm,
          restaurantId: restaurant._id,
        },
        { withCredentials: true },
      );
      console.log("Review submitted!", response.data);
      setMessage({ type: "success", text: "Review submitted!" });
      setReviewForm({ rating: 5, comment: "" });
      fetchRestaurantDetails();
    } catch {
      setMessage({ type: "error", text: "Error submitting review" });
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
    <div className="max-w-6xl mx-auto">
      {message.text && (
        <div
          className={`mb-4 p-4 rounded-lg ${
            message.type === "success"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Restaurant Header */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
        {restaurant?.images && restaurant.images[0] ? (
          <img
            src={restaurant.images[0]}
            alt={restaurant.name}
            className="w-full h-96 object-cover"
          />
        ) : (
          <div className="w-full h-96 bg-gray-200"></div>
        )}

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-2">{restaurant?.name}</h1>
          <div className="flex items-center mb-4">
            <MapPin className="h-5 w-5 text-gray-400 mr-1" />
            <span className="text-gray-600">{restaurant?.address}</span>
          </div>
          <div className="flex items-center mb-4">
            <Star className="h-5 w-5 text-yellow-400 fill-current" />
            <span className="ml-1 text-gray-600">
              {restaurant?.rating.toFixed(1)} •{" "}
              {restaurant?.reviews?.length || 0} reviews
            </span>
          </div>
          <p className="text-gray-700">{restaurant?.description}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Booking Section */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-2xl font-bold mb-4">Book a Table</h2>

            {bookingStep === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Date
                  </label>
                  <DatePicker
                    selected={selectedDate}
                    onChange={(date) => setSelectedDate(date)}
                    minDate={new Date()}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Time
                  </label>
                  <select
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="">Choose a time</option>
                    {timeSlots.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={checkAvailability}
                  disabled={!selectedTime}
                  className="w-full bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600 disabled:bg-gray-300"
                >
                  Check Availability
                </button>
              </div>
            )}

            {bookingStep === 2 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Available Tables</h3>
                <div className="grid grid-cols-2 gap-4">
                  {availableTables.map((table) => (
                    <div
                      key={table._id}
                      onClick={() => setSelectedTable(table)}
                      className={`p-4 border rounded-lg cursor-pointer ${
                        selectedTable?._id === table._id
                          ? "border-orange-500 bg-orange-50"
                          : "border-gray-200 hover:border-orange-300"
                      }`}
                    >
                      <p className="font-semibold">Table {table.tableNumber}</p>
                      <p className="text-sm text-gray-600">
                        Seats: {table.seats}
                      </p>
                    </div>
                  ))}
                </div>

                <button
                  onClick={bookTable}
                  disabled={!selectedTable}
                  className="w-full bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600 disabled:bg-gray-300"
                >
                  Confirm Booking
                </button>

                <button
                  onClick={() => setBookingStep(1)}
                  className="w-full text-orange-500 py-2"
                >
                  Back
                </button>
              </div>
            )}
          </div>

          {/* Reviews Section */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold mb-4">Reviews</h2>

            {/* Review Form */}
            {user && (
              <div className="mb-8 p-4 bg-gray-50 rounded-lg">
                <h3 className="text-lg font-semibold mb-4">Write a Review</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rating
                    </label>
                    <select
                      value={reviewForm.rating}
                      onChange={(e) =>
                        setReviewForm({ ...reviewForm, rating: e.target.value })
                      }
                      className="w-full px-4 py-2 border rounded-lg"
                    >
                      {[5, 4, 3, 2, 1].map((num) => (
                        <option key={num} value={num}>
                          {num} Stars
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Comment
                    </label>
                    <textarea
                      value={reviewForm.comment}
                      onChange={(e) =>
                        setReviewForm({
                          ...reviewForm,
                          comment: e.target.value,
                        })
                      }
                      rows="3"
                      className="w-full px-4 py-2 border rounded-lg"
                      placeholder="Share your experience..."
                    />
                  </div>

                  <button
                    onClick={submitReview}
                    className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600"
                  >
                    Submit Review
                  </button>
                </div>
              </div>
            )}

            {/* Reviews List */}
            <div className="space-y-4">
              {restaurant?.reviews?.map((review) => (
                <div key={review._id} className="border-b pb-4">
                  <div className="flex items-center mb-2">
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
                    <span className="ml-2 text-sm text-gray-500">
                      {review.user?.username}
                    </span>
                  </div>
                  <p className="text-gray-700">{review.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4">Opening Hours</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Monday - Friday</span>
                <span className="font-semibold">11:00 AM - 10:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Saturday - Sunday</span>
                <span className="font-semibold">10:00 AM - 11:00 PM</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4">Contact</h3>
            <div className="space-y-2">
              <p className="text-gray-600">📞 +1 234 567 890</p>
              <p className="text-gray-600">✉️ contact@restaurant.com</p>
              <p className="text-gray-600">📍 {restaurant?.address}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetails;

// pages/Home.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Calendar, Star, Clock } from "lucide-react";

const Home = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/restaurants`,
      );
      const data = await response.json();
      setData(data.restaurants);
    } catch (error) {
      console.error("Error fetching restaurants:", error);
      return [];
    }
  };

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center py-16">
        <h1 className="text-5xl font-bold text-gray-800 mb-4">
          Find Your Perfect Table
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Discover and book the best restaurants in town
        </p>
        <Link
          to="/restaurants"
          className="bg-orange-500 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-orange-600 inline-block"
        >
          Explore Restaurants
        </Link>
      </section>

      {/* Features */}
      <section className="grid md:grid-cols-3 gap-8">
        <div className="text-center p-6 bg-white rounded-lg shadow-md">
          <Search className="h-12 w-12 text-orange-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Easy Search</h3>
          <p className="text-gray-600">
            Find restaurants by location, cuisine, or name
          </p>
        </div>
        <div className="text-center p-6 bg-white rounded-lg shadow-md">
          <Calendar className="h-12 w-12 text-orange-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Instant Booking</h3>
          <p className="text-gray-600">
            Book your table in real-time with instant confirmation
          </p>
        </div>
        <div className="text-center p-6 bg-white rounded-lg shadow-md">
          <Star className="h-12 w-12 text-orange-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Reviews & Ratings</h3>
          <p className="text-gray-600">
            Read genuine reviews from other diners
          </p>
        </div>
      </section>

      {/* Popular Restaurants Preview */}
      <section>
        <h2 className="text-3xl font-bold text-center mb-8">
          Popular Restaurants
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {data.length === 0 ? (
            <p className="text-center col-span-3 text-gray-500">
              No Restaurants Available 😕
            </p>
          ) : (
            data.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-lg shadow-md overflow-hidden"
              >
                <img
                  src={item.images}
                  alt={item.name}
                  className="w-full h-48 object-cover"
                />
                <div className="p-4">
                  <h3 className="text-xl font-semibold mb-2">{item.name}</h3>
                  <p className="text-gray-600 mb-2">{item.address}</p>
                  <div className="flex items-center">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span className="ml-1 text-gray-600">{item.rating}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;

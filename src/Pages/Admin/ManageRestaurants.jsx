// pages/admin/ManageRestaurants.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { 
  PlusCircle, Edit, Trash2, Table as TableIcon, 
  Star, MapPin, Search 
} from "lucide-react";

const ManageRestaurants = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null });

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/restaurants`);
      setRestaurants(response.data.restaurants);
    } catch (error) {
      console.error("Error fetching restaurants:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/restaurants/${deleteModal.id}`, {
        withCredentials: true,
      });
      setRestaurants(restaurants.filter(r => r._id !== deleteModal.id));
      setDeleteModal({ show: false, id: null });
    } catch (error) {
      console.error("Error deleting restaurant:", error);
    }
  };

  const filteredRestaurants = restaurants.filter(restaurant =>
    restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    restaurant.address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Manage Restaurants</h1>
          <p className="text-gray-600 mt-1">View and manage all your restaurants</p>
        </div>
        <Link
          to="/admin/restaurants/create"
          className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 flex items-center"
        >
          <PlusCircle className="h-5 w-5 mr-2" />
          Add Restaurant
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search restaurants by name or address..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
      </div>

      {/* Restaurants Grid */}
      <div className="grid gap-6">
        {filteredRestaurants.map((restaurant) => (
          <div key={restaurant._id} className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div className="flex-1">
                  <div className="flex items-start">
                    {restaurant.images && restaurant.images[0] ? (
                      <img
                        src={restaurant.images[0]}
                        alt={restaurant.name}
                        className="w-24 h-24 object-cover rounded-lg mr-4"
                      />
                    ) : (
                      <div className="w-24 h-24 bg-gray-200 rounded-lg mr-4 flex items-center justify-center">
                        <span className="text-gray-400 text-xs">No image</span>
                      </div>
                    )}
                    
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-2">{restaurant.name}</h3>
                      <div className="flex items-center text-gray-600 mb-2">
                        <MapPin className="h-4 w-4 mr-1" />
                        <span className="text-sm">{restaurant.address}</span>
                      </div>
                      <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                        {restaurant.description}
                      </p>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-yellow-400 fill-current" />
                          <span className="ml-1 text-sm">{restaurant.rating?.toFixed(1) || "0.0"}</span>
                        </div>
                        <span className="text-sm text-gray-500">
                          Owner: {restaurant.owner?.username}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex mt-4 md:mt-0 space-x-2">
                  <Link
                    to={`/admin/restaurants/${restaurant._id}/tables`}
                    className="px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 flex items-center"
                    title="Manage Tables"
                  >
                    <TableIcon className="h-4 w-4" />
                  </Link>
                  <Link
                    to={`/admin/restaurants/edit/${restaurant._id}`}
                    className="px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 flex items-center"
                    title="Edit Restaurant"
                  >
                    <Edit className="h-4 w-4" />
                  </Link>
                  <button
                    onClick={() => setDeleteModal({ show: true, id: restaurant._id })}
                    className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 flex items-center"
                    title="Delete Restaurant"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {filteredRestaurants.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg">
            {/* <Hotel className="h-12 w-12 text-gray-300 mx-auto mb-4" /> */}
            <h3 className="text-lg font-medium text-gray-700 mb-2">No restaurants found</h3>
            <p className="text-gray-500 mb-4">
              {searchTerm ? "Try a different search term" : "Get started by creating your first restaurant"}
            </p>
            {!searchTerm && (
              <Link
                to="/admin/restaurants/create"
                className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 inline-flex items-center"
              >
                <PlusCircle className="h-5 w-5 mr-2" />
                Add Restaurant
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">Delete Restaurant</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this restaurant? This action cannot be undone and will also delete all associated tables, bookings, and reviews.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={handleDelete}
                className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteModal({ show: false, id: null })}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageRestaurants;
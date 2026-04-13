// pages/admin/ManageTables.jsx
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Plus, Trash2, Edit, Users } from "lucide-react";

const ManageTables = () => {
  const { restaurantId } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({ tableNumber: "", seats: "" });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchData();
  }, [restaurantId]);

  const fetchData = async () => {
    try {
      const [restaurantRes, tablesRes] = await Promise.all([
        axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/restaurants/${restaurantId}`),
        axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/restaurants/${restaurantId}/tables`, {
          withCredentials: true,
        }),
      ]);
      // console.log(restaurantRes, tablesRes)
      setRestaurant(restaurantRes.data.restaurant);
      setTables(tablesRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(
          `${import.meta.env.VITE_BACKEND_URL}/api/admin/tables/${editingId}`,
          formData,
          { withCredentials: true }
        );
      } else {
        await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/api/restaurants/${restaurantId}/tables`,
          formData,
          { withCredentials: true }
        );
      }
      fetchData();
      setShowAddModal(false);
      setFormData({ tableNumber: "", seats: "" });
      setEditingId(null);
    } catch (error) {
      console.error("Error saving table:", error);
    }
  };

  const handleDelete = async (tableId) => {
    if (window.confirm("Are you sure you want to delete this table?")) {
      try {
        await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/admin/tables/${tableId}`, {
          withCredentials: true,
        });
        fetchData();
      } catch (error) {
        console.error("Error deleting table:", error);
      }
    }
  };

  const handleEdit = (table) => {
    setFormData({ tableNumber: table.tableNumber, seats: table.seats });
    setEditingId(table._id);
    setShowAddModal(true);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">Manage Tables</h1>
            <p className="text-gray-600 mt-1">{restaurant?.name}</p>
          </div>
          <button
            onClick={() => {
              setFormData({ tableNumber: "", seats: "" });
              setEditingId(null);
              setShowAddModal(true);
            }}
            className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 flex items-center"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add Table
          </button>
        </div>

        {/* Tables List */}
        <div className="space-y-3">
          {tables.map((table) => (
            <div
              key={table._id}
              className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
            >
              <div className="flex items-center space-x-4">
                <div className="bg-orange-100 p-3 rounded-lg">
                  <Users className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <h3 className="font-semibold">Table {table.tableNumber}</h3>
                  <p className="text-sm text-gray-600">Seats: {table.seats} people</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(table)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(table._id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}

          {tables.length === 0 && (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-700 mb-2">No tables added yet</h3>
              <p className="text-gray-500 mb-4">Start by adding your first table</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600"
              >
                Add First Table
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Table Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">
              {editingId ? "Edit Table" : "Add New Table"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Table Number
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.tableNumber}
                  onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="Enter table number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Seats
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max="20"
                  value={formData.seats}
                  onChange={(e) => setFormData({ ...formData, seats: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="Enter number of seats"
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600"
                >
                  {editingId ? "Update" : "Add"} Table
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setFormData({ tableNumber: "", seats: "" });
                    setEditingId(null);
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageTables;
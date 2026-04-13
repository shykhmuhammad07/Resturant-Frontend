// components/Navbar.jsx
import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../Context/authContext";
import { UtensilsCrossed, LogOut, User, LayoutDashboard, Hotel, Users, Calendar, Star, Settings } from "lucide-react";

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <UtensilsCrossed className="h-8 w-8 text-orange-500" />
            <span className="text-xl font-bold text-gray-800">TableBook</span>
          </Link>

          <div className="flex items-center space-x-6">
            <Link to="/restaurants" className="text-gray-600 hover:text-orange-500">
              Restaurants
            </Link>
            
            {user ? (
              <>
                {user.role === "admin" ? (
                  // Admin Navigation
                  <div className="flex items-center space-x-4">
                    <Link to="/admin/dashboard" className="text-gray-600 hover:text-orange-500 flex items-center">
                      <LayoutDashboard className="h-5 w-5 mr-1" />
                      Dashboard
                    </Link>
                    <Link to="/admin/restaurants" className="text-gray-600 hover:text-orange-500 flex items-center">
                      <Hotel className="h-5 w-5 mr-1" />
                      Restaurants
                    </Link>
                    <Link to="/admin/bookings" className="text-gray-600 hover:text-orange-500 flex items-center">
                      <Calendar className="h-5 w-5 mr-1" />
                      Bookings
                    </Link>
                    <Link to="/admin/users" className="text-gray-600 hover:text-orange-500 flex items-center">
                      <Users className="h-5 w-5 mr-1" />
                      Users
                    </Link>
                  </div>
                ) : (
                  // User Navigation
                  <div className="flex items-center space-x-4">
                    <Link to="/dashboard" className="text-gray-600 hover:text-orange-500 flex items-center">
                      <LayoutDashboard className="h-5 w-5 mr-1" />
                      Dashboard
                    </Link>
                    <Link to="/my-bookings" className="text-gray-600 hover:text-orange-500 flex items-center">
                      <Calendar className="h-5 w-5 mr-1" />
                      My Bookings
                    </Link>
                    <Link to="/my-reviews" className="text-gray-600 hover:text-orange-500 flex items-center">
                      <Star className="h-5 w-5 mr-1" />
                      My Reviews
                    </Link>
                  </div>
                )}
                
                <div className="flex items-center space-x-3 ml-4 pl-4 border-l">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                      <span className="text-orange-600 font-semibold">
                        {user.username?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="ml-2">
                      <p className="text-sm font-medium text-gray-700">{user.username}</p>
                      <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                    </div>
                  </div>
                  <button
                    onClick={logout}
                    className="text-gray-600 hover:text-orange-500"
                    title="Logout"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-gray-600 hover:text-orange-500"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
// components/Navbar.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../Context/authContext";
import {
  HandPlatter,
  LogOut,
  LayoutDashboard,
  Hotel,
  Users,
  Calendar,
  Star,
  Menu,
  X,
} from "lucide-react";

const Navbar = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-white shadow-lg relative z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <HandPlatter className="h-9 w-9 text-orange-500" />
            <span className="text-xl font-extrabold text-gray-800">
              RESTAURANT HUB
            </span>
          </Link>

          {/* Hamburger Button */}
          <button
            className="md:hidden text-gray-700"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>

          {/* Menu */}
          <div
            className={`absolute z-50 md:static top-16 left-0 w-full md:w-auto bg-white md:flex md:items-center md:space-x-6 transition-all duration-300 ${
              isOpen ? "block" : "hidden"
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center md:space-x-6 p-4 md:p-0">
              
              <Link
                to="/restaurants"
                onClick={() => setIsOpen(false)}
                className="text-gray-600 hover:text-orange-500 py-2"
              >
                Restaurants
              </Link>

              {user ? (
                <>
                  {user.role === "admin" ? (
                    <>
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setIsOpen(false)}
                        className="text-gray-600 hover:text-orange-500 flex items-center py-2"
                      >
                        <LayoutDashboard className="h-5 w-5 mr-1" />
                        Dashboard
                      </Link>

                      <Link
                        to="/admin/restaurants"
                        onClick={() => setIsOpen(false)}
                        className="text-gray-600 hover:text-orange-500 flex items-center py-2"
                      >
                        <Hotel className="h-5 w-5 mr-1" />
                        Restaurants
                      </Link>

                      <Link
                        to="/admin/bookings"
                        onClick={() => setIsOpen(false)}
                        className="text-gray-600 hover:text-orange-500 flex items-center py-2"
                      >
                        <Calendar className="h-5 w-5 mr-1" />
                        Bookings
                      </Link>

                      <Link
                        to="/admin/users/edit"
                        onClick={() => setIsOpen(false)}
                        className="text-gray-600 hover:text-orange-500 flex items-center py-2"
                      >
                        <Users className="h-5 w-5 mr-1" />
                        Users
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/dashboard"
                        onClick={() => setIsOpen(false)}
                        className="text-gray-600 hover:text-orange-500 flex items-center py-2"
                      >
                        <LayoutDashboard className="h-5 w-5 mr-1" />
                        Dashboard
                      </Link>

                      <Link
                        to="/my-bookings"
                        onClick={() => setIsOpen(false)}
                        className="text-gray-600 hover:text-orange-500 flex items-center py-2"
                      >
                        <Calendar className="h-5 w-5 mr-1" />
                        My Bookings
                      </Link>

                      <Link
                        to="/my-reviews"
                        onClick={() => setIsOpen(false)}
                        className="text-gray-600 hover:text-orange-500 flex items-center py-2"
                      >
                        <Star className="h-5 w-5 mr-1" />
                        My Reviews
                      </Link>
                    </>
                  )}

                  {/* User Info */}
                  <div className="flex items-center space-x-3 mt-3 md:mt-0 md:ml-4 md:pl-4 md:border-l">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                        <span className="text-orange-600 font-semibold">
                          {user.username?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="ml-2">
                        <p className="text-sm font-medium text-gray-700">
                          {user.username}
                        </p>
                        <p className="text-xs text-gray-500 capitalize">
                          {user.role}
                        </p>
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
                <div className="flex flex-col md:flex-row md:items-center md:space-x-3 mt-3 md:mt-0">
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="text-gray-600 hover:text-orange-500 py-2"
                  >
                    Login
                  </Link>

                  <Link
                    to="/signup"
                    onClick={() => setIsOpen(false)}
                    className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;
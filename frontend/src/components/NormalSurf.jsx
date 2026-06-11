import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { fetchUsers } from "./api";
import axios from "axios";
import swal from "sweetalert";

const NormalSurf = ({ onBack }) => {
  // this is loading users from backend.
  //the endpoint is /search/explore.
  //it is returning a format
  {/**const [users, totalUsers] = await Promise.all([
          User.find(query)
            .skip(skip)
            .limit(limit)
            .lean(),
          User.countDocuments(query)
        ]); */}
    const [currentUser , setCurrentUser] = useState([]);
  
    //learned aboout maps.
  const [users, setUsers] = useState([]);
  //for loader to render.
  const [loading, setLoading] = useState(true);
  //for changing page and extracting new users
  const [page, setPage] = useState(1);
  // returned by backend , tells us if to fetch new users.
  const [hasMore, setHasMore] = useState(true);
  // this is for setting , clicked user data.
  const [userdata, setUserdata] = useState({});
  //this is the initial load of users.
  const limit = 10;
  //navigation to another pages.
  const navigate = useNavigate();
  //fetfch current user.
  async function getCurrentUser(){
      const data = await axios.get("http://localhost:7777/user/getCurrentUser" , {withCredentials : true});
      setCurrentUser(data);
  }
  useEffect(()=>{
    getCurrentUser();
  } , [])
    //using maps , handling data and setting after fetching .
  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchUsers(page, limit);
      setHasMore(data.hasMore);
      if (data.users && data.users.length > 0) {
        setUsers((prev) => {
          // Combine previous and new users
          const combinedUsers = [...prev, ...data.users];
          // Remove duplicates using a Map
          const uniqueUsers = Array.from(
            new Map(combinedUsers.map((user) => [user._id, user])).values()
          );
          return uniqueUsers;
        });
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      setLoading(false);
    }
  }, [page, limit]); // Add page and limit as dependencies

  useEffect(() => {
    loadUsers();
  }, [loadUsers]); // Call loadUsers whenever page changes

  // Throttle function moved outside component
  //learned about instances.
  const throttle = (func, wait) => {
    let timeout = null;
    return (...args) => {
      if (!timeout) {
        timeout = setTimeout(() => {
          func(...args);
          timeout = null;
        }, wait);
      }
    };
  };
  //for loading more users
  useEffect(() => {
    const handleScroll = throttle(() => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight &&
        !loading &&
        hasMore
      ) {
        setPage((prev) => prev + 1); // Increment page to trigger loadUsers
      }
    }, 500);

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loading, hasMore]); 
// send to backend for appending request.
const handleSendRequest = async (userId) => {
  try {
    alert(`Request sent to user with ID: ${userId}`);

    // Sending request to the server
    const response = await axios.post(
      "http://localhost:7777/request/sendRequest",
      { receiver: userId },  
      { withCredentials: true }  
    );

    console.log("response", response);

    // Check success message
    if (response.data.message === "Request sent") {
      swal("Success!", "Request sent successfully!", "success");
    } else {
      swal("Error!", "Request not sent, Please try again.", "error");
    }
  } catch (error) {
    console.error("Error:", error);

    // Handle different types of errors
    if (error.response && error.response.status === 400) {
      swal("Error!", "Bad request, please try again.", "error");
    } else {
      swal("Error!", "Something went wrong!", "error");
    }
  }
};
//handle click profile , a new page should open up with data. full data.
  const handleProfileClick = async (userId) => {
    try {
      const { data } = await axios.post(
        "http://localhost:7777/search/findById",
        { id: userId },
        { withCredentials: true }
      );
      setUserdata(data);
    } catch (error) {
      console.error("Error fetching user details:", error);
    }
  };

  // Add fallback for missing profile images
  const getProfileImage = (profile) => {
    return profile || "https://placehold.co/150"; // Default image
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-purple-50 to-blue-50 flex flex-col items-center py-8 px-4">
      <h1 className="text-4xl font-bold text-purple-600 mb-8 font-playfair">
        Match Connections
      </h1>

      <div className="w-full max-w-2xl grid gap-8">
        {users.map((user) => (
          <div
            key={user._id} // Ensure _id is unique
            className="relative bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden group cursor-pointer"
            onClick={() => handleProfileClick(user._id)}
          >
            <div className="relative h-64 overflow-hidden">
              <img
                src={getProfileImage(user.profile)}
                alt={user.name || "User profile"}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/150"; // Fallback on error
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-purple-900/60 to-transparent" />
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-2xl font-bold font-montserrat">
                  {user.name}
                </h2>
                <span className="bg-purple-500/90 text-xs px-3 py-1 rounded-full">
                  Verified
                </span>
              </div>

              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center">
                  <svg
                    className="w-5 h-5 mr-1"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span>4.8</span>
                </div>
                <div className="flex items-center">
                  <svg
                    className="w-5 h-5 mr-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  <span>{user.address}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{user.profession}</p>
                  <p className="text-sm opacity-90">
                    Active now{" "}
                    <span className="ml-2 w-2 h-2 bg-green-400 rounded-full inline-block"></span>
                  </p>
                </div>
                <button
                  className="bg-white text-purple-600 px-6 py-2 rounded-full font-semibold hover:bg-purple-50 transition-all transform hover:scale-105 shadow-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSendRequest(user._id);
                  }}
                >
                  Connect
                </button>
              </div>
            </div>

            <button className="absolute top-4 right-4 p-3 bg-white/90 rounded-full shadow-md hover:bg-purple-100 transition-colors">
              <svg
                className="w-6 h-6 text-purple-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {loading && (
        <div className="mt-8">
          <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {!hasMore && !loading && (
        <p className="mt-8 text-purple-600 font-semibold">
          No more users to show
        </p>
      )}

      <button
        className="mt-8 px-8 py-3 bg-purple-600 text-white rounded-full font-semibold hover:bg-purple-700 transition-all transform hover:scale-105 shadow-lg"
        onClick={onBack}
      >
        Back to Home
      </button>
    </div>
  );
};

export default NormalSurf;
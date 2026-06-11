import React, { useState, useEffect } from "react";
import axios from "axios";

const RequestBox = () => {
  const [pendingRequests, setPendingRequests] = useState([]);
  const [reload, setReload] = useState(1);

  async function getPendingRequest() {
    try {
      const response = await axios.get("http://localhost:7777/request/getRequests", {
        withCredentials: true
      });
      setPendingRequests(response.data.pendingRequests);
    } catch (error) {
      console.error("Error fetching pending requests:", error);
    }
  }

  async function acceptRequest(id) {
    try {
      await axios.post("http://localhost:7777/request/acceptRequest", { receiver: id }, { withCredentials: true });
      setReload(reload + 1);
    } catch (error) {
      console.error("Error accepting request:", error);
    }
  }

  useEffect(() => {
    getPendingRequest();
  }, [reload]);

  return (
    <div className="fixed top-0 left-0 w-full bg-white shadow-md overflow-x-auto whitespace-nowrap p-3 flex gap-4 z-50">
      {pendingRequests.map((item) => (
        <div key={item.received._id} className="inline-block text-center min-w-[80px]">
          <img
            src={item.received.profile}
            alt="Profile"
            className="w-12 h-12 rounded-full mx-auto"
          />
          <p className="text-xs mt-1">{item.received.name}</p>
          <button
            className="bg-blue-500 text-white px-2 py-1 rounded text-xs mt-1 hover:bg-blue-700"
            onClick={() => acceptRequest(item.received._id)} // FIXED HERE
          >
            Accept
          </button>
        </div>
      ))}
    </div>
  );
};

export default RequestBox;

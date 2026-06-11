import React, { useState  } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import swal from "sweetalert";
import Home from "./home";
const Signup = () => {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const [data, setData] = useState({
    name: "",
    profession: "",
    gender: "",
    address: "",
    religion: "",
    dob: "",
    phone: "",
    password: "",
    confirmPassword: "",
    profilePic: null,
  });

  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setData({ ...data, profilePic: e.target.files[0] });
  };

  const handleSubmit = async () => {
    try {
      let profileUrl = "";
      console.log("sending request")
      

      const userData = { ...data };
      
      

      const registerRes = await axios.post("http://localhost:7777/user/register", userData, {
        withCredentials: true,
      });
      console.log("sending request")


      swal("Success!", "Your account has been created!", "success");
    } catch (error) {
      swal("Error!", "Something went wrong. Please try again.", "error");
    }
  };

  const handleUploadfile = async()=>{
    try{
    if (data.profilePic) {
      const formData = new FormData();
      formData.append("image", data.profilePic);

      const uploadRes = await axios.post("http://localhost:7777/user/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        withCredentials: true,
      });
      console.log(uploadRes);
      let profileUrl = uploadRes.data.url;
      console.log(profileUrl);
      swal("success!", "Your account has been created!", "success");
      navigate("/home");
    }
  }catch(error){
    console.log(error);
    swal("error!" , )
  }
  }
  const canProceedToStep2 = data.name && data.profession && data.gender;
  const canProceedToStep3 =
    data.address &&
    data.religion &&
    data.dob &&
    data.phone &&
    data.password &&
    data.password === data.confirmPassword;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-pink-300 to-purple-500 p-6">
      <div className="bg-white p-10 rounded-xl shadow-2xl w-full max-w-lg">
        <h1 className="text-3xl font-extrabold text-center text-gray-800 mb-6">
          Matrimonial Sign Up
        </h1>
        <p className="text-center text-gray-600 mb-6">
          Find your perfect match by filling in your details
        </p>

        {step === 1 && (
          <div>
            <h2 className="text-2xl font-semibold mb-4 text-gray-700">
              Step 1: Basic Information
            </h2>
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={data.name}
              onChange={handleChange}
              className="w-full p-3 mb-3 border rounded-lg focus:ring-2 focus:ring-pink-400 focus:outline-none"
            />
              <input
                type="text"
                name="profession"
                placeholder="Profession"
                value={data.profession}
                onChange={handleChange}
                className="w-full p-3 mb-3 border rounded-lg focus:ring-2 focus:ring-pink-400 focus:outline-none"
              />
            <select
              name="gender"
              value={data.gender}
              onChange={handleChange}
              className="w-full p-3 mb-4 border rounded-lg focus:ring-2 focus:ring-pink-400 focus:outline-none"
            >
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            <button
              onClick={() => canProceedToStep2 && setStep(2)}
              disabled={!canProceedToStep2}
              className={`w-full py-3 rounded-lg font-bold ${
                canProceedToStep2
                  ? "bg-pink-500 text-white hover:bg-pink-600"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              Next ➜
            </button>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-2xl font-semibold mb-4 text-gray-700">
              Step 2: Additional Details
            </h2>
            <input
              type="text"
              name="address"
              placeholder="Address"
              value={data.address}
              onChange={handleChange}
              className="w-full p-3 mb-3 border rounded-lg focus:ring-2 focus:ring-pink-400 focus:outline-none"
            />
            <input
              type="text"
              name="religion"
              placeholder="Religion"
              value={data.religion}
              onChange={handleChange}
              className="w-full p-3 mb-3 border rounded-lg focus:ring-2 focus:ring-pink-400 focus:outline-none"
            />
            <input
              type="date"
              name="dob"
              value={data.dob}
              onChange={handleChange}
              className="w-full p-3 mb-3 border rounded-lg focus:ring-2 focus:ring-pink-400 focus:outline-none"
            />
            <input
              type="text"
              name="phone"
              placeholder="Phone Number"
              value={data.phone}
              onChange={handleChange}
              className="w-full p-3 mb-3 border rounded-lg focus:ring-2 focus:ring-pink-400 focus:outline-none"
            />
            <input
              type="password"
              name="password"
              placeholder="Create Password"
              value={data.password}
              onChange={handleChange}
              className="w-full p-3 mb-3 border rounded-lg focus:ring-2 focus:ring-pink-400 focus:outline-none"
            />
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={data.confirmPassword}
              onChange={handleChange}
              className="w-full p-3 mb-4 border rounded-lg focus:ring-2 focus:ring-pink-400 focus:outline-none"
            />
            {data.password !== data.confirmPassword && (
              <p className="text-red-500 text-sm mb-3">Passwords do not match</p>
            )}
            <div className="flex justify-between">
              <button
                onClick={() => setStep(1)}
                className="bg-gray-500 text-white py-3 px-5 rounded-lg hover:bg-gray-600 font-bold"
              >
                ◀ Back
              </button>
              <button
                onClick={() =>{ if (canProceedToStep3) {
                  setStep(3);
                  handleSubmit(); // Ensure handleSubmit is called
              }}}
                disabled={!canProceedToStep3}
                className={`py-3 px-5 rounded-lg font-bold ${
                  canProceedToStep3
                    ? "bg-pink-500 text-white hover:bg-pink-600"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Next ➜
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="text-2xl font-semibold mb-4 text-gray-700">
              Step 3: Upload Profile Picture
            </h2>
            <input
              type="file"
              onChange={handleFileChange}
              className="w-full p-3 mb-4 border rounded-lg focus:ring-2 focus:ring-pink-400 focus:outline-none"
            />
            <div className="flex justify-between">
              <button
                onClick={() => setStep(2)}
                className="bg-gray-500 text-white py-3 px-5 rounded-lg hover:bg-gray-600 font-bold"
              >
                ◀ Back
              </button>
              <button
                onClick={handleUploadfile}
                className="bg-green-500 text-white py-3 px-5 rounded-lg hover:bg-green-600 font-bold"
              >
                ✅ Submit
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Signup;
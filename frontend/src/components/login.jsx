import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const navigate = useNavigate();
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const validatePhoneNumber = (number) => {
        // Ensure it starts with +91
        
        // Remove +91 and check if it's a valid 10-digit number
        const phoneNumber = number;
        if (!/^\d{10}$/.test(phoneNumber)) {
            return { valid: false, formatted: number };
        }
        return { valid: true, formatted: number };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const { valid, formatted } = validatePhoneNumber(phone);
        if (!valid) {
            setError('Please enter a valid 10-digit phone number.');
            return;
        }

        setError('');
        try {
            const response = await axios.post(
                'http://localhost:7777/user/login',
                { phone: formatted, password },
                { withCredentials: true }
            );
            console.log(response);
            navigate('/home');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid phone or password');
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-gradient-to-r from-pink-500 to-red-500">
            <div className="bg-white p-8 rounded-lg shadow-lg w-96">
                <h1 className="text-2xl font-bold text-center text-gray-700 mb-4">Login</h1>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone Number</label>
                        <input
                            type="text"
                            id="phone"
                            name="phone"
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="Enter phone number"
                        />
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                    <button type="submit" className="w-full bg-pink-500 text-white py-2 rounded-lg hover:bg-pink-600 transition">Login</button>
                </form>
                <p className="text-sm text-center mt-4 text-gray-600">
                    Don't have an account? 
                    <button onClick={() => navigate('/signup')} className="text-pink-500 hover:underline">Sign Up</button>
                </p>
            </div>
        </div>
    );
};

export default Login;

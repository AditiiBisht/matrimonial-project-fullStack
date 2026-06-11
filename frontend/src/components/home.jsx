import React, { useState, useEffect } from 'react';
import axios from 'axios';
import NormalSurf from './NormalSurf';
import SwipeSurf from './SwipeSurf';
import Navbar from './navbar';
import RequestBox from "./receivedRequest";
import FriendBox from './friends';
import MessageInterface from './messages';
const Home = () => {
    const [isSwipeSurf, setIsSwipeSurf] = useState(false);
    const [friends, setFriends] = useState([]);
    const [currentData, setCurrentData] = useState({});

    useEffect(() => {
        const fetchFriends = async () => {
            try {
                const response = await axios.get('http://localhost:7777/request/getAllFriends', { withCredentials: true });
                setFriends(response.data.allFriends || []);
            } catch (error) {
                console.error('Error fetching friends:', error);
            }
        };

        const fetchCurrent = async () => {
            try {
                const response = await axios.get("http://localhost:7777/user/getCurrentUser", { withCredentials: true });
                setCurrentData(response.data || {});
            } catch (error) {
                console.error('Error fetching current user:', error);
            }
        };

        fetchFriends();
        fetchCurrent();
    }, []);

    return (
        <div>
            <div>
                <MessageInterface/>
                <RequestBox/>
                <FriendBox/>
            </div>
            {/* Header Section */}
            <div style={{ display: 'flex', alignItems: 'center', padding: '10px', background: '#f8f9fa' }}>
                <h2 style={{ marginRight: 'auto' }}>Matrimonial</h2>
                {currentData.profilePicture && (
                    <img
                        src={currentData.profilePicture}
                        alt="Profile"
                        style={{ width: '40px', height: '40px', borderRadius: '50%', marginRight: '10px' }}
                    />
                )}
                <span>{currentData.name}</span>
            </div>

            {/* Navigation Bar */}
            <Navbar isSwipeSurf={isSwipeSurf} setSwipeSurf={setIsSwipeSurf} />

            {/* Surfing Component */}
            {isSwipeSurf ? <SwipeSurf /> : <NormalSurf />}
        </div>
    );
};

export default Home;

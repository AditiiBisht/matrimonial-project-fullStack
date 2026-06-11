import React, { useEffect, useState, useRef } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { fetchUsers } from './api';
import axios from 'axios';
import swal from 'sweetalert';

const SwipeSurf = ({ onBack }) => {
    const [users, setUsers] = useState([]);
    const [currentUserIndex, setCurrentUserIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [swipeDirection, setSwipeDirection] = useState(null);
    const [backgroundColors, setBackgroundColors] = useState(['black', 'black']);
    const [tempBackground, setTempBackground] = useState(false);
    const limit = 10;
    const controls = useAnimation();

    // Refs
    const usersRef = useRef(users);
    const hasMoreRef = useRef(hasMore);
    const currentUserIndexRef = useRef(currentUserIndex);

    // Sync refs with state
    useEffect(() => {
        usersRef.current = users;
        hasMoreRef.current = hasMore;
        currentUserIndexRef.current = currentUserIndex;
    }, [users, hasMore, currentUserIndex]);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const data = await fetchUsers(page, limit);
            setHasMore(data.hasMore);
            if (data.users?.length) {
                setUsers(prev => {
                    const combined = [...prev, ...data.users];
                    const uniqueUsers = Array.from(
                        new Map(combined.map(user => [user._id, user])).values()
                    );
                    return uniqueUsers;
                });
            }
        } catch (error) {
            console.error('Failed to fetch users:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, [page]);

    const handleSwipe = async (direction) => {
        const currentUser = usersRef.current[currentUserIndexRef.current];

        setSwipeDirection(direction);
        setTempBackground(true);

        if (direction === 'right' && currentUser) {
            try {
                await axios.post(
                    "http://localhost:7777/request/sendRequest",
                    { receiver: currentUser._id },
                    { withCredentials: true }
                );
            } catch (error) {
                swal("Error!", error.response?.data?.message || "Request failed", "error");
            }
        }

        await controls.start({
            x: direction === 'right' ? 600 : -600,
            rotate: direction === 'right' ? 20 : -20,
            opacity: 0,
            transition: { duration: 0.3 }
        });

        setCurrentUserIndex(prev => {
            const newIndex = prev + 1;

            // Load next page if we reach end and more users available
            if (newIndex >= usersRef.current.length && hasMoreRef.current) {
                setPage(page + 1);
            }
            return newIndex;
        });

        controls.set({ x: 0, opacity: 1, rotate: 0 });
        setSwipeDirection(null);

        // Revert background colors after a very short delay
        setTimeout(() => {
            setTempBackground(false);
        }, 100); // Adjust the duration as needed
    };

    // Loading state
    if (loading && page === 1) {
        return (
            <div className="flex justify-center items-center h-screen" style={{ background: `linear-gradient(to right, ${backgroundColors[0]}, ${backgroundColors[1]})` }}>
                <div className="w-20 h-20 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"/>
            </div>
        );
    }
    // No more users state
    if (currentUserIndex >= users.length && !hasMore) {
        return (
            <div className="flex flex-col items-center justify-center h-screen" style={{ background: `linear-gradient(to right, ${backgroundColors[0]}, ${backgroundColors[1]})` }}>
                <h1 className="text-3xl font-bold text-gray-800 mb-6">No more matches!</h1>
                <button
                    onClick={onBack}
                    className="px-8 py-3 bg-pink-500 text-white rounded-full font-bold hover:bg-pink-600 transition-all transform hover:scale-105"
                >
                    Discover More
                </button>
            </div>
        );
    }

    const currentUser = users[currentUserIndex];

    return (
        <div
            className="min-h-screen flex flex-col items-center p-6"
            style={{
                background: `linear-gradient(to right, ${tempBackground ? (swipeDirection === 'right' ? '#FFC3A0' : '#2193b0') : backgroundColors[0]}, ${tempBackground ? (swipeDirection === 'right' ? 'green' : 'red') : backgroundColors[1]})`,
                transition: 'background 0.01s ease'
            }}
        >
            <div className="w-full max-w-lg relative">
                {/* Feedback Icons */}
                <motion.div
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                    animate={{ opacity: swipeDirection ? 1 : 0 }}
                >
                    {swipeDirection === 'right' && (
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="text-green-500 bg-white rounded-full p-4 shadow-xl"
                        >
                            <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
                            </svg>
                        </motion.div>
                    )}
                    {swipeDirection === 'left' && (
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="text-red-500 bg-white rounded-full p-4 shadow-xl"
                        >
                            <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                            </svg>
                        </motion.div>
                    )}
                </motion.div>

                {/* Swipe Card */}
                <motion.div
                    animate={controls}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    onDrag={(event, info) => {
                        const x = info.offset.x;
                        setSwipeDirection(x > 0 ? 'right' : 'left');
                    }}
                    onDragEnd={async (event, info) => {
                        if (info.offset.x > 150) {
                            await handleSwipe('right');
                        } else if (info.offset.x < -150) {
                            await handleSwipe('left');
                        } else {
                            await controls.start({ x: 0, opacity: 1, rotate: 0 });
                            setSwipeDirection(null);
                        }
                    }}
                    className="relative rounded-3xl shadow-2xl overflow-hidden cursor-grab active:cursor-grabbing"
                >
                    {currentUser && (
                        <div className="relative h-[600px]">
                            <img
                                src={currentUser.profile || "https://placehold.co/150"}
                                alt={currentUser.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    e.target.src = "https://placehold.co/150";
                                }}
                            />
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 p-6">
                                <div className="text-white">
                                    <div className="flex items-center justify-between mb-4">
                                        <h2 className="text-3xl font-bold">{currentUser.name}</h2>
                                        <span className="flex items-center bg-pink-500 px-3 py-1 rounded-full">
                                            <svg className="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                                            </svg>
                                            4.8
                                        </span>
                                    </div>
                                    <p className="text-lg mb-2">{currentUser.profession}</p>
                                    <div className="flex items-center mb-4">
                                        <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                                        </svg>
                                        <span>{currentUser.address}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </motion.div>

                {/* Action Buttons */}
                <div className="flex justify-center space-x-8 mt-8">
                    <button
                        onClick={() => handleSwipe('left')}
                        className="p-4 bg-white rounded-full shadow-lg hover:bg-red-50 transition-all transform hover:scale-110"
                    >
                        <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>

                    <button className="p-4 bg-white rounded-full shadow-lg hover:bg-yellow-50 transition-all transform hover:scale-110">
                        <svg className="w-12 h-12 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd"/>
                        </svg>
                    </button>

                    <button
                        onClick={() => handleSwipe('right')}
                        className="p-4 bg-white rounded-full shadow-lg hover:bg-green-50 transition-all transform hover:scale-110"
                    >
                        <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SwipeSurf;

import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaHeart, FaRegHeart, FaComment, FaPaperPlane } from "react-icons/fa";

const Center = () => {
    const [friends, setFriends] = useState([]);
    const [posts, setPosts] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [likedPosts, setLikedPosts] = useState({});

    // Fetch Friends
    useEffect(() => {
        axios.get("http://localhost:7777/request/getAllFriends", { withCredentials: true })
            .then(response => setFriends(response.data))
            .catch(error => console.error("Error fetching friends:", error));
    }, []);

    // Fetch Posts (with pagination)
    useEffect(() => {
        if (!hasMore) return;

        axios.get(`http://localhost:7777/search/getPosts?page=${page}`, { withCredentials: true })
            .then(response => {
                setPosts(prevPosts => [...prevPosts, ...response.data.posts]);
                setHasMore(response.data.hasMore);
            })
            .catch(error => console.error("Error fetching posts:", error));
    }, [page]);

    // Infinite Scroll
    useEffect(() => {
        const handleScroll = () => {
            if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 50 && hasMore) {
                setPage(prevPage => prevPage + 1);
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [hasMore]);

    // Like Button Toggle
    const toggleLike = (postId) => {
        setLikedPosts(prev => ({
            ...prev,
            [postId]: !prev[postId],
        }));
    };

    return (
        <div className="w-1/2 mx-auto p-4 flex flex-col items-center">
            {/* Stories Section */}
            <div className="flex space-x-3 overflow-x-auto py-4 border-b border-gray-300 dark:border-gray-700 w-full justify-center">
                {friends.map(friend => (
                    <button key={friend._id} className="relative w-16 h-16 rounded-full border-4 border-red-500 p-1 transition-all hover:scale-110">
                        <img 
                            src={friend.profilePic} 
                            alt={friend.name} 
                            className="w-full h-full rounded-full object-cover" 
                        />
                        <span className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-xs text-white text-center p-1 rounded-b-full">
                            {friend.name}
                        </span>
                    </button>
                ))}
            </div>

            {/* Posts Section */}
            <div className="mt-6 space-y-6 w-full">
                {posts.map(post => (
                    <div key={post._id} className="bg-white dark:bg-gray-800 shadow-md rounded-lg">
                        {/* User Info */}
                        <div className="flex items-center p-3 border-b border-gray-200 dark:border-gray-600">
                            <img src={post.userProfilePic} alt="User" className="w-10 h-10 rounded-full" />
                            <h4 className="text-lg font-semibold ml-3 dark:text-white">{post.userName}</h4>
                        </div>

                        {/* Post Image */}
                        {post.image && (
                            <img src={post.image} alt="Post" className="w-full max-h-[500px] object-cover" />
                        )}

                        {/* Actions */}
                        <div className="flex justify-between items-center p-3">
                            <div className="flex space-x-4">
                                <button onClick={() => toggleLike(post._id)} className="text-xl">
                                    {likedPosts[post._id] ? (
                                        <FaHeart className="text-red-500" />
                                    ) : (
                                        <FaRegHeart />
                                    )}
                                </button>
                                <button className="text-xl">
                                    <FaComment />
                                </button>
                                <button className="text-xl">
                                    <FaPaperPlane />
                                </button>
                            </div>
                        </div>

                        {/* Post Content */}
                        <div className="p-3">
                            <p className="font-semibold dark:text-white">{post.userName} <span className="font-normal dark:text-gray-300">{post.content}</span></p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Center;

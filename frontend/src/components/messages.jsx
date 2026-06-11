import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useCookies } from 'react-cookie';
import { format, parseISO } from 'date-fns';

const MessageInterface = () => {
  const [cookies] = useCookies(['token']);
  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState({
    user: true,
    conversations: true,
    messages: true
  });
  const [error, setError] = useState('');

  // Fetch current user
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get('http://localhost:7777/user/getCurrentUser', {
          withCredentials : true
        });
        setUser(response.data.currentUserData);
        setLoading(prev => ({ ...prev, user: false }));
      } catch (err) {
        setError('Failed to load user data');
        setLoading(prev => ({ ...prev, user: false }));
      }
    };
    fetchUser();
  }, [cookies.token]);

  // Fetch conversations
  useEffect(() => {
    const fetchConversations = async () => {
      if (!user?._id) return;
      try {
        const response = await axios.get('http://localhost:7777/request/getAllFriends', {
          withCredentials : true,
        });
        setConversations(response.data.allFriends);
        setLoading(prev => ({ ...prev, conversations: false }));
      } catch (err) {
        setError('Failed to load conversations');
        setLoading(prev => ({ ...prev, conversations: false }));
      }
    };
    fetchConversations();
  }, [user?._id, cookies.token]);

  // Fetch messages when conversation is selected
  useEffect(() => {
    const fetchMessages = async () => {
      if (!selectedConversation) return;
      try {
        const response = await axios.get(
          `http://localhost:7777/message/getAllMessages?id=${selectedConversation.friend._id}`,
          { headers: { Authorization: `Bearer ${cookies.token}` } }
        );
        setMessages(response.data.messages);
        setLoading(prev => ({ ...prev, messages: false }));
      } catch (err) {
        setError('Failed to load messages');
        setLoading(prev => ({ ...prev, messages: false }));
      }
    };
    setLoading(prev => ({ ...prev, messages: true }));
    fetchMessages();
  }, [selectedConversation, cookies.token]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !user?._id || !selectedConversation) return;

    try {
      // Optimistic update
      const tempMessage = {
        senderId: user._id,
        content: newMessage,
        timestamp: new Date().toISOString(),
        isRead: false
      };
      
      setMessages(prev => [...prev, tempMessage]);
      setNewMessage('');

      await axios.post('/api/message/sendMessage', {
        me: user._id,
        friend: selectedConversation.friend._id,
        mess: newMessage
      }, {
        headers: { Authorization: `Bearer ${cookies.token}` }
      });
    } catch (err) {
      setError('Failed to send message - please try again');
      // Rollback optimistic update
      setMessages(prev => prev.slice(0, -1));
    }
  };

  if (loading.user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Conversations Sidebar */}
      <div className="w-1/3 bg-white border-r border-gray-200">
        <div className="p-4 bg-gray-50 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Messages</h2>
        </div>
        
        {loading.conversations ? (
          <div className="p-4 flex justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="overflow-y-auto h-[calc(100vh-4rem)]">
            {conversations.map(convo => (
              <div
                key={convo.friend._id}
                onClick={() => setSelectedConversation(convo)}
                className={`p-4 hover:bg-gray-50 cursor-pointer ${
                  selectedConversation?.friend._id === convo.friend._id ? 'bg-blue-50' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <img
                    src={convo.friend.profilePicture}
                    alt={convo.friend.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                      <h3 className="font-medium text-gray-800">{convo.friend.name}</h3>
                      {convo.latestMessage && (
                        <span className="text-xs text-gray-500">
                          {format(parseISO(convo.latestMessage.timestamp), 'HH:mm')}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 truncate">
                      {convo.latestMessage?.content || 'No messages yet'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chat Main Area */}
      <div className="flex-1 flex flex-col">
        {selectedConversation ? (
          <>
            <div className="p-4 bg-white border-b border-gray-200">
              <div className="flex items-center gap-3">
                <img
                  src={selectedConversation.friend.profilePicture}
                  alt={selectedConversation.friend.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {selectedConversation.friend.name}
                  </h2>
                  <p className="text-sm text-gray-500">Active now</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
              {loading.messages ? (
                <div className="flex justify-center items-center h-full">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                </div>
              ) : messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.senderId === user._id ? 'justify-end' : 'justify-start'} mb-4`}
                >
                  <div
                    className={`max-w-[70%] rounded-lg p-3 ${
                      message.senderId === user._id
                        ? 'bg-blue-500 text-white'
                        : 'bg-white border border-gray-200'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className={`text-xs mt-1 ${
                      message.senderId === user._id ? 'text-blue-100' : 'text-gray-500'
                    }`}>
                      {format(parseISO(message.timestamp), 'HH:mm')}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={sendMessage} className="p-4 bg-white border-t border-gray-200">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Send
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <p className="text-gray-500 text-lg">Select a conversation to start chatting</p>
          </div>
        )}
      </div>

      {error && (
        <div className="fixed bottom-4 right-4 p-4 bg-red-100 text-red-700 rounded-lg shadow-lg">
          {error}
        </div>
      )}
    </div>
  );
};

export default MessageInterface;
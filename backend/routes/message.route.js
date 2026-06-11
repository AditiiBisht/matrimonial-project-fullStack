import { Router } from 'express';
import { User, Message } from '../database/user.schema.js';
import { verifyToken } from '../middlewares/auth.middleware.js';
import mongoose from 'mongoose';

const messageRouter = Router();

// Helper function to find or create a message document
async function getOrCreateMessageDoc(userId) {
    let messageDoc = await Message.findOne({ userId });
    if (!messageDoc) {
        messageDoc = await Message.create({ userId, messagedFriends: [] });
    }
    return messageDoc;
}

messageRouter.get("/getAllMessages", verifyToken, async (req, res) => {
    const friendId = req.query.id; // The friend's ID
    if (!mongoose.Types.ObjectId.isValid(friendId)) {
        return res.status(400).json({ error: "Invalid friend ID" });
    }

    try {
        const myId = req.user_data._id; // Logged-in user's ID
        const messages = await getOrCreateMessageDoc(myId);

        // Find messages with the specific friend
        const conversation = messages.messagedFriends.find(f => f.friend.toString() === friendId);

        if (!conversation) {
            return res.status(200).json({ messages: [] }); // No messages found with that friend
        }

        res.status(200).json({ messages: conversation.texts });
    } catch (error) {
        console.error("Error fetching messages:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

messageRouter.post("/sendMessage",verifyToken ,  async (req, res) => {
    const { me, friend, mess } = req.body;

    if (!mongoose.Types.ObjectId.isValid(me) || !mongoose.Types.ObjectId.isValid(friend)) {
        return res.status(400).json({ error: "Invalid user IDs" });
    }

    if (typeof mess !== 'string' || mess.length === 0) {
        return res.status(400).json({ error: "Message content is required" });
    }

    try {
        const myMessages = await getOrCreateMessageDoc(me);
        const friendMessages = await getOrCreateMessageDoc(friend);

        const messageData = { senderId: me, timestamp: Date.now(), content: mess };

        // Add message to sender's conversation
        let myConversation = myMessages.messagedFriends.find(f => f.friend.toString() === friend);
        if (!myConversation) {
            myConversation = { friend, texts: [] };
            myMessages.messagedFriends.push(myConversation);
        }
        myConversation.texts.push(messageData);
        await myMessages.save();

        // Add message to receiver's conversation
        let friendConversation = friendMessages.messagedFriends.find(f => f.friend.toString() === me);
        if (!friendConversation) {
            friendConversation = { friend: me, texts: [] };
            friendMessages.messagedFriends.push(friendConversation);
        }
        friendConversation.texts.push(messageData);
        await friendMessages.save();

        res.status(200).json({ msg: "Message sent successfully" });
    } catch (error) {
        console.error("Error sending message:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

//get all users who sent messages
//sort it in order of timestamp of message.
//order of both mine and his messages would matter
messageRouter.get('/messaged-friends',verifyToken , async (req, res) => {
    try {
        const userId = req.user_data._id;

        // Fetch conversations for the user
        const conversations = await Message.findOne({ userId: userId })
            .populate({
                path: 'messagedFriends.friend',
                select: 'name profilePicture' // Populate only necessary fields
            })
            .lean(); // Use lean() to get a plain JavaScript object

        if (!conversations) {
            return res.status(404).json({ message: 'No conversations found' });
        }

        // Sort conversations by the latest message timestamp
        conversations.messagedFriends.sort((a, b) => {
            const lastMessageA = a.texts[a.texts.length - 1]?.timestamp || 0;
            const lastMessageB = b.texts[b.texts.length - 1]?.timestamp || 0;
            return new Date(lastMessageB) - new Date(lastMessageA);
        });

        // Map the sorted conversations to the desired response format
        const sortedFriends = conversations.messagedFriends.map(friendConversation => {
            const latestMessage = friendConversation.texts[friendConversation.texts.length - 1];
            return {
                friend: friendConversation.friend,
                latestMessage: latestMessage ? latestMessage.content : '',
                timestamp: latestMessage ? latestMessage.timestamp : null,
                isRead: latestMessage ? latestMessage.isRead : false
            };
        });

        res.json(sortedFriends);
    } catch (error) {
        console.error('Error fetching messaged friends:', error);
        res.status(500).json({ message: 'Error fetching messaged friends' });
    }
});
/**const messageSchema = new mongoose.Schema({
    userId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'User',
        required : true,
    },
    messagedFriends : [{
        friend : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "User",
            required : true,
        },
        texts : [{
            senderId : {
                type : mongoose.Schema.Types.ObjectId,
                required : true,
            },
            timestamp : {
                type : Date,
                default : Date.now
            },
            isRead : {
                type : Boolean,
                default : false,
            },
            content : {
                type : String,
                maxLength : 200,
            }

        }]
    }]
}) */

export default messageRouter;

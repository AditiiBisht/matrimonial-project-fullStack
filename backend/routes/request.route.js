import { Router } from 'express';
import mongoose from 'mongoose';
import { Request as Friend , Friend as Request } from '../database/user.schema.js';
import { Post } from '../database/user.schema.js';
import { verifyToken } from '../middlewares/auth.middleware.js';
const requestRouter = Router();

// Sending request
//make changes here 
requestRouter.post('/sendRequest',verifyToken ,  async (req, res) => {

    const { sender = req.user_data._id, receiver } = req.body;
    const session = await mongoose.startSession();
    session.startTransaction();
    console.log("sender" , sender , "receiver" ,  receiver);

    try {
        // Find or create the sender's friend document.
        let userSender = await Friend.findOne({ userId: sender }).session(session);
        if (!userSender) {
            userSender = new Friend({ userId: sender, sentRequests: [], receivedRequests: [] });
        }

        // Find or create the receiver's friend document
        let userReceiver = await Friend.findOne({ userId: receiver }).session(session);
        if (!userReceiver) {
            userReceiver = new Friend({ userId: receiver, sentRequests: [], receivedRequests: [] });
        }

        // Check if a request already exists and is not rejected
        const existingSentRequest = userSender.sentRequests.find(request => 
            request.sent.toString() === receiver && (request.status === 'accepted' || request.status === 'pending')
        );
        const existingReceivedRequest = userReceiver.receivedRequests.find(request => 
            request.received.toString() === sender && (request.status === 'accepted' || request.status === 'pending')
        );

        if (existingSentRequest || existingReceivedRequest) {
            return res.status(400).json({existingReceivedRequest , existingSentRequest });
        }

        // Add the sent request to the sender's document
        userSender.sentRequests.push({
            sent: receiver,
            status: "pending"
        });

        // Add the received request to the receiver's document
        userReceiver.receivedRequests.push({
            received: sender,
            status: "pending"
        });

        // Save both documents
        await userSender.save({ session });
        await userReceiver.save({ session });
        
        await session.commitTransaction();
        session.endSession();

        res.status(200).json({ message: "Request sent" });

    } catch (error) {
        console.error("Error in sending request:", error);
        await session.abortTransaction();
        session.endSession();
        res.status(500).send("Internal server error");
    }
});

// Accepting request
// Accepting request
requestRouter.post('/acceptRequest', verifyToken, async (req, res) => {
    const sender = req.user_data._id;
    const { receiver } = req.body;

    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        // Update the receiver's document
        const updatedReceiver = await Friend.findOneAndUpdate(
            {
                userId: sender,
                "receivedRequests.received": receiver,
                "receivedRequests.status": "pending"
            },
            {
                $set: {
                    "receivedRequests.$.status": "accepted",
                    "receivedRequests.$.acceptedAt": new Date()
                }
            },
            { new: true, session }
        );

        if (!updatedReceiver) {
            await session.abortTransaction();
            return res.status(400).json({ message: "No pending request found for receiver" });
        }

        // Update the sender's document
        const updatedSender = await Friend.findOneAndUpdate(
            {
                userId: receiver,
                "sentRequests.sent": sender,
                "sentRequests.status": "pending"
            },
            {
                $set: {
                    "sentRequests.$.status": "accepted",
                    "sentRequests.$.acceptedAt": new Date()
                }
            },
            { new: true, session }
        );

        if (!updatedSender) {
            await session.abortTransaction();
            return res.status(400).json({ message: "No pending request found for sender" });
        }

        // Ensure Request document exists for sender and receiver
        let frnd = await Request.findOne({ userId: sender });
        let frnd2 = await Request.findOne({ userId: receiver });

        if (!frnd) {
            frnd = new Request({ userId: sender, friends: [] });
        }
        if (!frnd2) {
            frnd2 = new Request({ userId: receiver, friends: [] });
        }

        // Add friends to the array
        if (!frnd.friends.includes(receiver)) frnd.friends.push(receiver);
        if (!frnd2.friends.includes(sender)) frnd2.friends.push(sender);

        // Save both updated friend lists
        await frnd.save();
        await frnd2.save();

        await session.commitTransaction();
        res.status(200).json({
            message: "Request accepted",
            sender: updatedSender,
            receiver: updatedReceiver
        });

    } catch (error) {
        await session.abortTransaction();
        console.error("Error in accepting request:", error);
        res.status(500).send("Internal server error");

    } finally {
        session.endSession();
    }
});

// Rejecting a request
requestRouter.delete('/deleteRequest',verifyToken ,  async (req, res) => {
    const { sender, receiver } = req.body;
    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        // Update the receiver's document
        const updatedReceiver = await Friend.findOneAndUpdate(
            {
                userId: receiver,
                "receivedRequests.received": sender,
                "receivedRequests.status": "pending"
            },
            {
                $set: {
                    "receivedRequests.$.status": "rejected",
                    "receivedRequests.$.acceptedAt": new Date()
                }
            },
            { new: true, session }
        );

        if (!updatedReceiver) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: "No pending request found for receiver" });
        }

        // Update the sender's document
        const updatedSender = await Friend.findOneAndUpdate(
            {
                userId: sender,
                "sentRequests.sent": receiver,
                "sentRequests.status": "pending"
            },
            {
                $set: {
                    "sentRequests.$.status": "rejected",
                    "sentRequests.$.acceptedAt": new Date()
                }
            },
            { new: true, session }
        );

        if (!updatedSender) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: "No pending request found for sender" });
        }

        await session.commitTransaction();
        session.endSession();

        res.status(200).json({
            message: "Request rejected",
            sender: updatedSender,
            receiver: updatedReceiver
        });
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        console.error("Error while rejecting request:", error);
        res.status(500).send("Internal server error");
    }
});

//get all requests , pending only.
requestRouter.get("/getRequests",verifyToken ,  async (req, res) => {
  const userId = req.user_data._id;

  try {
      // Find the user's friend document
      const userRequests = await Friend.findOne({ userId: userId })
    .populate("receivedRequests.received", "_id name profile") // Get name and profile
    .populate("sentRequests.sent", "_id name profile");
    console.log(userRequests);
      if (!userRequests) {
          return res.status(200).json({ pendingRequests: [] ,sentPendingreq : [] });
      }

      // Filter pending requests from receivedRequests
      const pendingRequests = userRequests.receivedRequests.filter(
          request => request.status === "pending"
      );
      const sentPendingreq = userRequests.sentRequests.filter(
        request => request.status == "pending",
      )

      res.status(200).json({ pendingRequests , sentPendingreq });
  } catch (error) {
      console.error("Error retrieving requests:", error);
      res.status(500).send("Internal server error");
  }
});
//get all friends , although simle hoskta hia prr lets try.
requestRouter.get("/allFriends/:id",verifyToken ,  async (req, res) => {
    const user = req.params.id;

    try {
        const item = await Friend.findOne({ userId: user }); // Use findOne instead of find

        if (!item) {
            return res.status(200).json({ friends: [] });
        }

        // Use .filter() instead of .find()
        const allFriends = item.receivedRequests.filter(request => request.status === "accepted");
        const allFriends2 = item.sentRequests.filter(request => request.status === "accepted");

        return res.status(200).json({ allFriends, allFriends2 });
    } catch (error) {
        console.log(error);
        res.status(500).send("Error while handling all friends");
    }
});
//easy friend retriveal
requestRouter.get("/getAllFriends",verifyToken ,  async function (req, res) {  
    const user = req.user_data._id;
    console.log(user);

    try {
        // Get from friends schema.
        const current = await Request.findOne({ userId: user })
        .populate("friends" , "_id name profile");
        if (!current) {
            return res.status(200).json({ friends: [] });
        }

        const allFriends = current.friends;
        res.status(200).json({ allFriends });

    } catch (error) {
        console.error("Error in getAllFriends:", error);
        res.status(500).send("Internal server error from getAllFriends");
    }
});
//get all posts of friends.
requestRouter.get("/getPosts", verifyToken, async (req, res) => {
    try {
        const userId = req.user_data._id;
        const page = parseInt(req.query.page) || 1; // Get the page number from query params
        const pageSize = 10; // Number of posts per request

        // Step 1: Find user's friends
        const friendsDoc = await Request.findOne({ userId }).lean();
        if (!friendsDoc) {
            return res.status(404).json({ message: "Friends not found" });
        }

        const friendIds = friendsDoc.friends;

        // Step 2: Get posts of friends
        let posts = await Post.find({ userId: { $in: friendIds } }).lean();

        // Step 3: Shuffle the posts to randomize them
        posts = posts.sort(() => Math.random() - 0.5);

        // Step 4: Implement pagination
        const paginatedPosts = posts.slice((page - 1) * pageSize, page * pageSize);

        res.status(200).json({
            posts: paginatedPosts,
            hasMore: page * pageSize < posts.length, // Check if more posts are available
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});
//delete endpoiint.
requestRouter.delete("/deleteFriend",verifyToken ,  async (req, res, next) => {
    const { sender, receiver } = req.body;
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const f1 = await Request.findOne({ userId: sender });
        const f2 = await Request.findOne({ userId: receiver });

        if (!f1 || !f2) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({ message: "No matching friend to delete" });
        }

        // Remove receiver from sender's friends list
        f1.friends.pull(receiver);
        await f1.save({ session });

        // Remove sender from receiver's friends list
        f2.friends.pull(sender);
        await f2.save({ session });

        // Update the receiver's document
        const updatedReceiver = await Friend.findOneAndUpdate(
            { userId: receiver },
            { $pull: { receivedRequests: { received: sender, status: "accepted" } } },
            { new: true, session }
        );

        if (!updatedReceiver) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: "No pending request found for receiver" });
        }

        // Update the sender's document
        const updatedSender = await Friend.findOneAndUpdate(
            { userId: sender },
            { $pull: { sentRequests: { sent: receiver, status: "pending" } } },
            { new: true, session }
        );

        if (!updatedSender) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: "No pending request found for sender" });
        }

        await session.commitTransaction();
        session.endSession();
        res.status(200).json({ message: "Friend deleted successfully" });
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        next(error); // Pass the error to the next middleware
    }
});
export default requestRouter;

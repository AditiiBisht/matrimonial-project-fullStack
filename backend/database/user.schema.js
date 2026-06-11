import { kMaxLength } from "buffer";
import { profile } from "console";
import mongoose from "mongoose";
import { type } from "os";



//all four schemas for system.
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        index : true,
    },
    phone: {
        type: String,
        required: true,
        trim: true,
        unique: true,
    },
    dob: {
        type: Date,
        required: true,
    },
    profession: {
        type: String,
        required: true,
        trim: true,
    },
    gender: {
        type: String,
        enum: ['male', 'female', 'other'],
        required: true,
    },
    religion: {
        type: String,
        required: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
        trim: true,
    },
    address: {
        type: String,
        required: true,
        trim: true,
    } , 
    profile : {
        type : String,
        default : "https://www.pngitem.com/pimgs/m/146-1468479_my-profile-icon-blank-profile-picture-circle-hd.png"
    },
    
});
//updated waala post schema.
const postSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true, // Each user has only one document for all their posts
    },
    posts: [{
        content: {
            type: String,
            default: "",
        },
        media: [{
            type: String, // URLs to images or videos
        }],
        timestamp: {
            type: Date,
            default: Date.now, // Timestamp for the post
        },
        likes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User", // Reference to users who liked the post
        }],
        comments: [{
            userId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User", // Reference to the user who commented
                required: true,
            },
            text: {
                type: String,
                required: true,
                maxLength: 50, // Limit comment length
            },
            timestamp: {
                type: Date,
                default: Date.now, // Timestamp for the comment
            }
        }]
    }]
});
// const postSchema = new mongoose.Schema({
//     userId: {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: 'User',
//         required: true, // Assuming userId is required
//     },
//     posts: [{
//         link: {
//             type: String,
//         },
//         caption: {
//             type: String,
//             default: '',
//             maxlength: 100, // Corrected property for maximum length
//         },
//         likes: [{
//             type: mongoose.Schema.Types.ObjectId,
//             ref: 'User',
//         }],
//         comments: [{
//             userId: {
//                 type: mongoose.Schema.Types.ObjectId,
//                 ref: 'User',
//                 required: true,
//             },
//             text: {
//                 type: String,
//                 required: true,
//                 trim: true,
//                 maxlength: 100,
//             },
//             time: {
//                 type: Date,
//                 default: Date.now,
//             },
//         }],
//     }],
// });

const friendSchema = new mongoose.Schema({
    userId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User", 
        required : true,
    },
    friends : [{type : mongoose.Schema.Types.ObjectId  , ref : "User"}]
});
//message Schema updated wala.
const messageSchema = new mongoose.Schema({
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
})
// const messageSchema = new mongoose.Schema({
//     participants: [
//       {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: 'User',
//         required: true,
//       },
//     ],
//     messages: [
//       {
//         senderId: {
//           type: mongoose.Schema.Types.ObjectId,
//           ref: 'User',
//           required: true,
//         },
//         content: {
//           type: String,
//           required: true,
//           trim: true,
//           maxlength: 200,
//         },
//         timestamp: {
//           type: Date,
//           default: Date.now,
//         },
//         read: {
//           type: Boolean,
//           default: false,
//         },
//       },
//     ],
//   }, { timestamps: true });
// Enum for gender
//
//request accept ya reject ke liye


const requestSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    receivedRequests: [{
        received: {
            type: mongoose.Schema.Types.ObjectId,
            ref : "User",
            required: true,
        },
        status: {
            type: String,
            enum: ["none" , "pending", "accepted", "rejected","blocked"],
            default: "none"
        },
        acceptedAt: {
            type: Date,
            default: null // Initially null, will be set when the request is accepted
        }
    }],
    sentRequests: [{
        sent: {
            type: mongoose.Schema.Types.ObjectId,
            ref : "User" , 
            required: true,
        },
        status: {
            type: String,
            enum: ["none" , "pending", "accepted", "rejected","blocked"],
            default: "none"
        },
        acceptedAt: {
            type: Date,
            default: null // Initially null, will be set when the request is accepted
        }
    }]
});



const Gender = {
    MALE: 'male',
    FEMALE: 'female',
    OTHER: 'other',
};

// Create the model
const User = mongoose.model('User', userSchema);
const Post = mongoose.model('Post' , postSchema);
const Friend = mongoose.model('Friend' , friendSchema);
const Message = mongoose.model('Message' , messageSchema);
const Request = mongoose.model('Request' , requestSchema);
export {User , Post , Friend , Message , Request};

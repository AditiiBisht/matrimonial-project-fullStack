import express from 'express';
import {User} from '../database/user.schema.js';
import {generateToken} from '../middlewares/auth.middleware.js';
import admin from '../database/firebase.js';
import {verifyToken} from '../middlewares/auth.middleware.js';
import {decodeData} from '../middlewares/auth.middleware.js';
import multer from 'multer';
import cloudinary from 'cloudinary';
import fs from 'fs';
const userRouter = express.Router();
const upload = multer({dest : 'uploads/'});


userRouter.post('/upload-multiple', verifyToken, upload.array('image', 3), async (req, res) => {
    try {
      const files = req.files;
      if (!files || files.length === 0) {
        return res.status(400).json({ message: 'No files uploaded' });
      }
  
      const uploadPromises = files.map(async (file) => {
        const result = await cloudinary.uploader.upload(file.path);
        fs.unlinkSync(file.path);
        return result.secure_url;
      });
  
      const urls = await Promise.all(uploadPromises);
  
      // Update the user's posts array with the new URLs
      await User.findOneAndUpdate(
        { _id: req.userId },
        { $push: { posts: { $each: urls } } }
      );
  
      res.status(200).json({ message: 'Files uploaded successfully', urls });
    } catch (error) {
      console.log('Error in uploading files', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

//upload file 
userRouter.post('/upload' ,verifyToken ,  upload.single('image') , async (req , res) => {
    try{
    const file = req.file;
    console.log(file);
    const result = await cloudinary.uploader.upload(file.path );
    console.log(result.secure_url);
    fs.unlinkSync(req.file.path);
    //this is set while creating a user token.
    await User.findOneAndUpdate({_id : req.user_data._id} , {profile : result.secure_url});
    res.status(200).json({message : "file uploaded successfully" , url : result.secure_url});
    console.log();
    }catch(error){
        console.log("error in uploading file" , error);
        res.status(500).json({message : "Internal server error"});
    }
});


// Register a new user  --> done bss left with image
userRouter.post('/register' ,  async (req, res) => {
    const { name, phone, password, dob, profession, gender, religion, address } = req.body;
    console.log(name, phone, password, dob, profession, gender, religion, address);


    try {
        const user = await User.findOne({ phone });
        if (user) {
            console.log("User already exists");
            return res.status(400).json({ message: "User already exists" });
        }

        const newUser = await User.create({
            name, phone, password, dob, profession, gender, religion, address
        });
        console.log("new user" , newUser);

        // Generate token jwt krle
        const token = generateToken(req , newUser);
        console.log("new token " , token);

        // Set token in cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            expires: new Date(Date.now() + 1 * 60 * 60 * 1000) // 1 hour
        });

        return res.status(201).json({ message: "User created successfully with id " + newUser._id });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
});


//login a user.  --> done 
userRouter.post('/login' ,async (req , res) => {

    const {phone , password} = req.body;
    console.log(phone , password);

    try{
        const user = await User.findOne({phone});
        if(!user){
            console.log("user do not exists");
            res.status(400).json({message : " user do not exists please register "});
        }
        if(password  != user.password){

            console.log("incorrect password");
            res.status(400).json({message : "incorrect password"});

        }
        //generate token
        const token = generateToken(req , user);
        //set krdee token ko
        res.cookie('token' , token , {
            httpOnly : true,
            secure : true,
            sameSite : 'none',
            expires : new Date(Date.now() + 1 * 60 * 60 * 1000)
        });
        return res.status(200).json({message : " login successfull" , token});

    }catch(error){
        console.log("error in login funciton" , error);
        res.status(500).json({message : "Internal server error"});
    }


});
//login with a otp ->not done
userRouter.post('/generate-otp' ,async (req , res) => {

    const {phone} = req.body;
    if(!phone){
        return res.status(400).json({message : "phone number is required"});
    }
    try{
        const verificationid = await admin.auth().createSessionCookie(phone ,  { expiresIn: 5 * 60 * 1000 });
        res.status(200).json({message : "otp sent successfully" , verificationid});
    }catch(error){
        console.log('error sending otp ' , error);
        res.status(500).json({message : "Internal server"});
    }
})
//verify otp -> not done
userRouter.post('/verify-otp', async (req, res) => {
    const { idToken } = req.body;  // Token received from frontend after OTP verification

    if (!idToken) {
        return res.status(400).json({ message: "ID Token is required" });
    }

    try {
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        return res.status(200).json({ message: "OTP verified successfully", uid: decodedToken.uid });
    } catch (error) {
        console.log("Error verifying OTP: ", error);
        return res.status(400).json({ message: "Invalid or expired OTP" });
    }
});


//update a user. --> done bss left with image stuff
userRouter.put('/update' ,verifyToken ,  async(req , res) => {

    const { profession , address} = req.body;
    console .log( profession , address);

    try{
        const cookie = req.cookies.token;
        const u  = decodeData(req , res);
        console.log("user" , u);
        if(!u){
            return res.status(400).json({message : "user not found"});
        }
        const user =await User.findOne({_id : u._id});
        if(!user){
            return res.status(400).json({message : "user not found"});
        }
        user.profession = profession;
        user.address = address;
        await user.save();
        return res.status(200).json({message : "user updated successfully"});
    }catch(error){
        console.log("error in updating user" , error);
        return res.status(500).json({message : "Internal server error"});
    }
});


//delete the user. --->done
userRouter.delete('/delete', verifyToken, async (req, res) => {
    try {
        // Decode the data from the token
        const data = decodeData(req, res);
        if (!data) {
            return res.status(400).json({ message: "User not found" });
        }

        // Find the user by ID
        const user = await User.findOne({ _id: data._id });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Delete the user
        await user.deleteOne(); // Use deleteOne to remove the document

        return res.status(200).json({ message: "User deleted successfully" });
    } catch (error) {
        console.log("Error in deleting user", error);
        if (error.name === 'CastError') {
            return res.status(400).json({ message: "Invalid user ID" });
        }
        return res.status(500).json({ message: "Internal server error" });
    }
});

//get current user data.
userRouter.get("/getCurrentUser" , verifyToken , async(req, res) => {
    try{
        const data = await User.findOne({_id : req.user_data._id});
        if(data){
            return res.status(200).json({currentUserData : data})
        }
        return res.status(404).json({msg : "user not found"});

    }catch(error){
        return res.status(500).json({
            msg : "internal server  error"
        });
    }
})

export default userRouter;
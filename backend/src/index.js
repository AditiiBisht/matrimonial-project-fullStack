import express from 'express';
import dotenv from 'dotenv';
import connectToDb from '../database/mongo.db.js';
import userRouter from '../routes/user.route.js';
import requestRouter from '../routes/request.route.js';
import messageRouter from '../routes/message.route.js';
import searchRouter from '../routes/search.route.js';
import cookieParser from 'cookie-parser';
import cloudinary from 'cloudinary';
import cors from 'cors';

const app = express();
const port = 7777;
connectToDb();
app.use(express.json());
app.use(cookieParser());
app.use(cors( {origin: "http://localhost:5173", 
    credentials: true }));
dotenv.config();
cloudinary.config({
    cloud_name : process.env.CCN,
    api_key : process.env.CCA,
    api_secret : process.env.CCS
});

//user router for login , signup , update , delete.
app.use('/user' , userRouter);
app.use('/request' , requestRouter);
app.use('/search' , searchRouter);
app.use('/message' , messageRouter);

app.listen(port , () => {
    console.log(`server is running on the port ${port}`)
})
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
//simple function.
const generateToken = (req , user) => {
    const token = jwt.sign({
        _id: user._id,
        name: user.name,
        phone: user.phone,
        dob: user.dob,
        profession: user.profession,
    }, process.env.SECRET, {
        expiresIn: '1h',
    });
    req.user_data = user;
    console.log(token);
    return token;
};

//middleware
const verifyToken = (req , res , next) =>{
    const token = req.cookies.token;
    console.log("cookies mai token" , token);
    if(!token){
        return res.status(401).json({message : "Unauthorized access"});
    }
    try{
        const decoded = jwt.verify(token , process.env.SECRET);
        req.user_data = decoded;
        console.log("decoded middle ware" , decoded);
        next();

    }catch(error){
        console.log("error in token verification : " , error);
        return res.status(401).json({message : "Unauthorized access"});
    }
}

//export decoded data.
const decodeData = (req, res) => {
    console.log("decoding data start");

    const token = req.cookies.token;
    console.log("decoding data start");
    if (!token) {
        return 0;
    }
    try {
        const decoded = req.user_data;
        console.log("decoding data finish", decoded);
        return decoded;
    } catch (error) {
        console.log("error in token verification:", error);
        return 0;
    }
};

export  {decodeData , verifyToken , generateToken};


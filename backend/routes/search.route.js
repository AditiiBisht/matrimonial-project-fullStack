import {Router } from 'express';
import {User} from '../database/user.schema.js';
import { parse } from 'dotenv';
import { verifyToken } from '../middlewares/auth.middleware.js';



const searchRouter = Router();

//get all name from database .
searchRouter.get("/allNames" ,verifyToken ,  async (req , res) => {
    try{
        const users  = await User.find();
        let names = [];
        users.forEach((user) => {
            names.push(user.name);
        });

        res.status(200).json({names});
    }catch(error){
        console.log("error in fetching names" , error);
        res.status(500).json({message : "Internal server error"});
    }
})

searchRouter.get('/explore', verifyToken, async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
  
    try {
      const currentUserId = req.user_data._id;
      const query = { _id: { $ne: currentUserId } };
  
      // Add filters
      ['religion', 'profession', 'address'].forEach(field => {
        if (req.query[field]) query[field] = req.query[field];
      });
  
      const [users, totalUsers] = await Promise.all([
        User.find(query)
          .skip(skip)
          .limit(limit)
          .lean(),
        User.countDocuments(query)
      ]);
  
      const hasMore = totalUsers > (skip + limit);
      
      res.status(200).json({
        users,
        hasMore,
        totalUsers,
        currentPage: page,
      });
    } catch (error) {
      console.error('Error in fetching users:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });
  

//search a user by name.
searchRouter.get("/search" ,verifyToken ,  async(req, res) => {
    const {name , profession , address , religion} = req.query;
    try{
        const users = await User.find({name : {$regex : name , $options : 'i'}});
        res.status(200).json({users});
    }catch(error){
        console.log("error in searching user" , error);
        res.status(500).json({message : "Internal server error"});
    }
});

searchRouter.post("/findById" , verifyToken , async(req, res) => {
  const {id} = req.body;
  try{
    const user = await User.findOne({_id : id});
    res.status(200).json({user});
  }catch(errror){
    console.log("error" , errror);
    res.status(500).json({message : "internal server error"});
  }
})





export default searchRouter;

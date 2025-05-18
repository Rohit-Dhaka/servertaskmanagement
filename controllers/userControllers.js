const Task = require('../models/Task.js');
const User = require('../models/User.js');
const bcrypt = require('bcrypt');




const getUsers  = async (req,res)=>{
    try{
        const users = await User.find({role:'member'}).select('-password')
        const userWithTaskCounts = await Promise.all(users.map(async(user) =>{
            const pendingTasks = await Task.countDocuments({assignedTo:user._id, status:"pending"});
            const inProgressTasks = await Task.countDocuments({assignedTo: user._id,status:"In progress"});
            const completedTasks = await Task.countDocuments({assignedTo: user._id,status:"Completed"})
            
            return {...user._doc,
                pendingTasks,
                inProgressTasks,
                completedTasks
            }

        }));
        res.json(userWithTaskCounts)

    }
    catch(error){
        res.status(500).json({message:"Server error",error:error.message})
    }
}


const getUserById  = async (req,res)=>{
    try{
        const user = await User.findById(req.params.id).select("-password");
        if(!user) return res.status(404).json({messages:"User not found"})
        res.json(user);
    }
    catch(error){
        res.status(500).json({message:"Server error",error:error.message})
    }
}




module.exports = {getUsers ,getUserById}

const User = require('../models/User.js')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')


// Generate JWT Token
const generateToken = (userId)=>{
    return jwt.sign({id:userId},process.env.SECRET_KEY, {expiresIn:'7d'});
}


// @desc Register a new user
// @route POST /api/auth/register 
// @access Public
const registerUser = async (req,res) =>{

    try{
        const {name, email,password,profileImageUrl,adminInviteToken} = req.body;
        console.log(adminInviteToken)
        //check if user already exists
        const userExists = await User.findOne({email});
        if(userExists){
            return res.status(400).json({message:"User already exists"})
        }

        let role = 'member';
        if(adminInviteToken && adminInviteToken === process.env.ADMIN_INVITE_TOKEN){
            role = 'admin';
        }
        //hashedPassword
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password,salt);

        // Create new user
        const user = await User.create({name,email,password:hashedPassword,profileImageUrl,role});
        res.status(201).json({_id:user._id,
            name:user.name,
            email:user.email,
            role:user.role,
            profileImageUrl:user.profileImageUrl,
            token: generateToken(user._id),
        })


    } catch(error){
        res.status(500).json({message:"Server error",error:error.message})
    }
};



// @desc Register a new user
// @route POST /api/auth/ login
// @access Public
const loginUser = async (req,res) =>{
      try{
        const {email,password} = req.body;
        const user = await User.findOne({email});
        if(!user){
            return res.status(401).json({message:"Invalid email"})            
        }
        //compare password
        const isMatch = await bcrypt.compare(password, user.password)
        if(!isMatch){
            return res.status(401).json({message:"Invalid email or password"})
        }
        res.json({
            _id:user._id,
            name:user.name,
            email:user.email,
            role:user.role,
            profileImageUrl:user.profileImageUrl,
            token:generateToken(user._id)
        })
        
    } catch(error){
        res.status(500).json({message:"Server error",error:error.message})
    }
};




// @desc Register a new user
// @route GET /api/auth/ profile
// @access Private(Requires JWT)
const getUserProfile = async (req,res) =>{
      try{
        const user = await User.findById(req.user.id).select("-password");
        if(!user){
            return res.status(404).json({message:"User not found"})
        }
        res.json(user)
        
    } catch(error){
        res.status(500).json({message:"Server error",error:error.message})
    }
};





// @desc update user profile
// @route PUT /api/auth/ profile
// @access Private(Requires JWT)
const updateUserProfile = async (req,res) => {
      try{
        const user = await User.findById(req.user.id);
        if(!user){
            return res.status(404).json({message:"User not found"})
        }
        user.name = req.user.name || user.name
        user.email = req.user.email || user.email

        if(req.body.password){
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(req.body.password, salt)
        }
        const uploadUser = await user.save();
        res.json({
            _id: uploadUser._id,
            name: uploadUser.name,
            email:uploadUser.email,
            role:uploadUser.role,
            token:generateToken(uploadUser._id),
        });
        
    } catch(error){
        res.status(500).json({message:"Server error",error:error.message})
    }
};

module.exports = {registerUser, loginUser,getUserProfile  ,updateUserProfile}









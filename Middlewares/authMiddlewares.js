const jwt = require('jsonwebtoken')
const User = require('../models/User.js')


const protect = async (req,res,next)=>{
    try{
        let token  = req.headers.authorization;
        
        if(token && token.startsWith('Bearer')){            
            token = token.split(' ')[1];
            
            const decode = jwt.verify(token, process.env.SECRET_KEY);
            console.log("decode" , decode)
            req.user = await User.findById(decode.id).select('-password');
            next();

        }else{
            res.status(401).json({message:"Not authorized, no token"});
        }

    }
    catch(error){
        console.log(error)
    }
}

//Middleware for Admin - only access
const adminOnly = (req,res,next)=>{
    if(req.user && req.user.role === "admin"){
        next();
    }else{
        res.status(403).json({message:"Access denied ,admin only" })
    }

}

module.exports = {protect, adminOnly}
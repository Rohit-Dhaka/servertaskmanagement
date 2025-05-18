const express = require('express')
const app = express()
const dotenv = require('dotenv')
const cors = require('cors')
const connentDB = require('./config/db.js')
const authRoutes = require('./routes/authRoutes.js')
const userRoutes = require('./routes/userRoutes.js')
const taskRoutes = require('./routes/taskRoutes.js')
dotenv.config();


// Middleware to handle CORS


app.use(cors({
    origin: process.env.CLIENT_URL || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'], // ✅ optional, usually not needed
}));

// Middleware 
app.use(express.json())

// Connect Database
connentDB()

//Routes
app.use('/api/auth',authRoutes)
app.use('/api/users',userRoutes)
app.use('/api/tasks',taskRoutes)
// app.use('/api/reports',reportRoutes)

//Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT,()=>
    console.log(`Server running on port ${PORT}`)
)

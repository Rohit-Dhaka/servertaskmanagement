const express = require('express')
const { protect, adminOnly } = require('../Middlewares/authMiddlewares')
const   {getUsers ,getUserById}= require('../controllers/userControllers')
const router = express.Router()


router.get('/',protect ,adminOnly ,getUsers)
router.get('/:id',protect ,adminOnly,getUserById)



module.exports = router;
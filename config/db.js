const mongoose = require('mongoose')

const connentDB = async () =>{
    try{
        await mongoose.connect(process.env.URL).then(()=>{
            console.log("mongoDb is connect")
        })

    }
    catch(error){
        console.log(error)
        process.exit(1)
    }
}

module.exports = connentDB
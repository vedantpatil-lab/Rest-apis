const mongoose = require("mongoose")

const connectDB = async(req,res)=>{
    try {
        console.log("MONGO_URI =", process.env.MONGODB_URI);
        const connection = await mongoose.connect(process.env.MONGODB_URI)
        console.log("MONGODB CONNECTED SUCCESSFULLY !")
    } catch (error) {
        console.error("MONGODB CONNECTION FAILED !", error)
    }
}

module.exports = connectDB;
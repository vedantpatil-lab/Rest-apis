const mongoose = require("mongoose")
const bcrypt = require("bcrypt")

const userSchema = new mongoose.Schema({
    name: {
        type:String,
        required: true,
    },
    email:{
        type: String,
        required: [true, "Email is required"],
        unique: true
    },
    password:{
        type: String, 
        required: [true, "Password is required !"],
        minLength: 6
    },
    otp:{
        type: Number
    },
    otpExpiry:{
        type: Date
    },
    role:{
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    }
}, {timestamps : true})

userSchema.pre("save", async function (next){
    if(!this.isModified('password')) return next();

    try {
        const salt = await bcrypt.genSalt(10)
        this.password = await bcrypt.hash(this.password, salt)
        next();
    } catch (error) {
        next(error);
    } 
})

const User = mongoose.model('User', userSchema)

module.exports = User;
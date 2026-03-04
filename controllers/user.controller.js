const User = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { default: mongoose } = require("mongoose");
const multer = require("multer");
const { mailSend, sendResetMail, sendOtpMail } = require("../utility/sendMail");

const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password) return res.status(400).json({ message: "All fields are required !" })

        const user = await User.findOne({ email })
        if (user) return res.status(409).json({ message: "User already exists !" })

        const newUser = new User({ name, email, password, role })
        await newUser.save();

        const newResponse = newUser.toObject();
        delete newResponse.password;
        const subject = "Sign UP Message !"
        const body = "Congratulations, You've successfully Sign Up !"
        mailSend(newUser, subject, body)
        res.status(201).json({ message: "User created successfully !", user: newResponse })
    } catch (error) {
        console.error("Register error : ", error)
        res.status(500).json({ message: "Server Error !" })
    }
}

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ message: "All fields are required !" })

        const user = await User.findOne({ email })
        if (!user) return res.status(404).json("User not found !")

        const checkPassword = await bcrypt.compare(password, user.password)
        if (!checkPassword) return res.status(401).json({ message: "Invalid Credientials !" })

        const accessToken = jwt.sign({ userId: user._id }, process.env.JWT_ACCESS_SECRET_KEY, { expiresIn: "1d" })
        const refreshToken = jwt.sign({ userId: user._id }, process.env.JWT_REFRESH_SECRET_KEY, { expiresIn: '7d' })

        const subject = 

        res.cookie("refresh-token", refreshToken, { httpOnly: true })
        res.status(200).json({ message: "Login successful!", accessToken });

    } catch (error) {
        console.error("Login Error", error)
        res.status(500).json({ message: "Server Error !" })
    }
}

const getVerify = async (req, res) => {
    try {
        res.status(201).json({ message: "You are verified !" })
    } catch (error) {
        console.error("Error in verifying")
        res.status(500).json({ message: "Server Error !" })
    }
}

const logout = async (req, res) => {
    try {
        res.clearCookie('token', { httpOnly: true })
        res.status(200).json({ message: "Logout successfull !" })
    } catch (error) {
        console.error("Logout Error !");
        res.status(500).json({ message: "Server Error !" })
    }
} 

const tokenRefresh = async (req, res) => {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: "No refresh token found !" })

    try {
        const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET_KEY)
        const newAccessToken = jwt.sign(
            { userId: decoded.userId },
            process.env.JWT_REFRESH_SECRET_KEY,
            { expiresIn: "15m" }
        );
        return res.status(200).json({
            accessToken: newAccessToken,
            message: "Access token refreshed successfully",
        });
    } catch (error) {
        console.error("Refresh Token Error:", error);
        return res.status(403).json({ message: "Invalid or expired refresh token" });
    }
}

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password");
        if (users.length === 0) {
            return res.status(404).json({ message: "No users found" });
        }

        res.status(200).json({
            message: "Users fetched successfully!",
            count: users.length,
            users,
        });
    } catch (error) {
        console.error("Users fetching error:", error);
        res.status(500).json({ message: "Server error!" });
    }
};

const getUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid user ID!" });
        }
        const user = await User.findById(id).select('-password')
        if (!user) return res.status(404).json({ message: "User not found !" })
        res.status(200).json({
            message: "User fetched successfully!",
            user
        });
    } catch (error) {
        console.error("User fetching error !")
        res.status(500).json({ message: "Server Error !" })
    }
}

const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, password, role } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(404).json({ message: "Invalid User ID !" })
        }

        const updateData = {}
        if (name) updateData.name = name;
        if (email) updateData.email = email;
        if (role) updateData.role = role;
        if (password) updateData.password = bcrypt.hash(password, 10)

        const updatedUser = await User.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true,
        }).select("-password")

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found!" });
        }
        res.status(200).json({
            message: "User updated successfully!",
            user: updatedUser,
        })
    } catch (error) {
        console.error("Update User Error !", error)
        res.status(500).json({ message: "Server Error !!" })
    }
}

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user ID!" });
    }
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ message: "User not found!" });
    }
    res.status(200).json({ message: "User deleted successfully!" });
  } catch (error) {
    console.error("Delete User Error:", error);
    res.status(500).json({ message: "Server Error!" });
  }
};

const fileUpload = async(req, res)=>{
    try {
        res.status(200).json({message: "File Uploaded Successfully !"})
    } catch (error) {
        console.error("File Upload Error !")
        res.status(500).json({message: "Server Error !"})
    }
}

const resetMail  = async(req,res)=>{
    try {
        const {email} = req.body;
        const authHeader = req.header("Authorization")
        if(!authHeader) return res.status(404).json({message: "NO token found !"})
        const token = authHeader.startsWith('Bearer ') ? authHeader.split(" ")[1] : authHeader;
        if(!email) return res.status(404).json({message : "Email required !"})
        sendResetMail(email, token)
        res.status(200).json({message: "Email Sent !"})
    } catch (error) {
        console.error("Error in Reset mail")
        res.status(500).json({message: "Server Error !"})
    }
}

const resetPassword = async(req, res)=>{
    try {
        const { token } = req.params;
        console.log(token);
        const {password} = req.body;
        console.log(password);
        if(!token) return res.status(400).json({message: "No token provided! "})
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET_KEY)
        console.log(process.env.JWT_ACCESS_SECRET_KEY, decoded);
        const user = await User.findById(decoded.userId)
        if(!user) return res.status(404).json({message: "User not found !"})
        const salt = await bcrypt.genSalt(10)
        const hashPassword = await bcrypt.hash(password, salt)
        user.password = hashPassword;
        res.status(200).json({message: "Password Updated SuccessFully !", user})
    } catch (error) {
        console.error("Error in Reset Password ", error)
        res.status(500).json({message : "Server Error !"})
    }
}

const forgotPassword = async(req,res)=>{
    try {
        const {email} = req.body;
        const user = await User.findOne({email})
        if(!user) return res.status(404).json({message : "User not found !"})
        
        const otp = Math.round(100000 + Math.random() * 900000)
        const otpExpiry = Date.now() + 5 * 60 * 1000;

        user.otp = otp;
        user.otpExpiry = otpExpiry;

        await user.save();
        sendOtpMail(email,otp)

        res.status(200).json({message : "OTP sent !"})
    } catch (error) {
        console.error("Error in sending otp !")
        res.status(500).json({message: "Server Error !"})
    }
}

const verifyOTP = async(req, res)=>{
    try {
        const {email, otp} = req.body;
        const user = await User.findOne({email})
        if(!user) return res.status(404).json({message : "User not found !"})
        
        if(user.otp !== parseInt(otp)){
            return res.status(400).json({message : "Wrong OTP !"})
        }

        if(Date.now() > user.otpExpiry) {
            return res.status(400).json({message : "OTP is expired !"})
        }
        res.status(200).json({message: "OTP verified successfully !"})
    } catch (error) {
        console.error("Error in verify otp !")
        res.status(500).json({message: "Server Error !"})
    }
}

const passwordReset = async(req, res)=>{
    try {
        const {email, newPassword} = req.body;
        const user = await User.findOne({email})
        if(!user) return res.status(404).json({message : "User not found !"})
        
        const hashedPassword = await bcrypt.hash(newPassword, 10)

        user.password = hashedPassword;
        user.otp = null;
        user.otpExpiry = null;
        await user.save();

        res.status(200).json({message : "Password Reset Successful !", user})
    } catch (error) {
        console.error("Error in Password reset !")
        res.status(500).json({message : "Server Error !"})
    }
}


module.exports = { register, login, getVerify, logout, tokenRefresh, getAllUsers, getUser, updateUser, deleteUser, fileUpload, resetPassword, resetMail, forgotPassword, verifyOTP, passwordReset };
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");


const verifyAdmin = async (req, res, next) => {
    const authHeader = req.header('Authorization')
    if (!authHeader) return res.status(401).json({ message: "No token found !" })
    const token = authHeader.startsWith('Bearer ') ? authHeader.split(" ")[1] : authHeader;
    try {
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET_KEY)
        const id = decoded.userId;
        const user = await User.findById(id);
        if (!user) return res.status(404).json({ message: "User not found !" })

        if (user.role !== 'admin') {
            return res.status(400).json({ message: "Access denied: Admins only!" })
        }

        req.user = user;
        next();
    } catch (error) {
        console.error("Admin verification error:", error);
        res.status(401).json({ message: "Invalid or expired token!" });
    }
}

module.exports = verifyAdmin; 

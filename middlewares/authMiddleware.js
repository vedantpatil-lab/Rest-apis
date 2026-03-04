const jwt = require("jsonwebtoken")

const verifyToken = async(req,res, next)=>{
    const authHeader = req.header('Authorization')
    if(!authHeader) return res.status(401).json({message : "No token found !"})
    const accessToken = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;
    try {
        const decode = jwt.verify(accessToken, process.env.JWT_ACCESS_SECRET_KEY)
        console.log("decode: ", decode)
        req.userId = decode.userId
        next();
    } catch (error) {
        console.error("Token error", error)
        res.status(500) .json({message: "Server Error !"})
    }
}

module.exports = verifyToken;
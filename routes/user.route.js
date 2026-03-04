const express = require("express");
const {register, login, getVerify, logout, tokenRefresh, getAllUsers, getUser, updateUser, deleteUser, fileUpload, resetPassword, resetMail, forgotPassword, verifyOTP, passwordReset } = require("../controllers/user.controller");
const verifyToken = require("../middlewares/authMiddleware");
const verifyAdmin = require("../middlewares/verifyAdmin");
const upload = require("../middlewares/uploadFile");

const router = express.Router();

router.post('/register', register)
router.post('/login', login)
router.get('/verify', verifyToken, getVerify)
router.post('/logout', logout)
router.post('/refresh-token', tokenRefresh)
router.get('/getUsers', verifyAdmin, getAllUsers)
router.get('/user/:id', getUser)
router.put('/userUpdate/:id', updateUser)
router.delete('/delete/:id', deleteUser)
router.post('/upload', upload.single("file"), fileUpload)
router.post('/uploadMany', upload.array("myFiles", 3), fileUpload)
router.post('/reset-password',resetMail)
router.post('/reset-pass/:token', resetPassword)
router.post('/forgot-password', forgotPassword)
router.post('/verifyOtp', verifyOTP)
router.post('/resetOtp', passwordReset)
module.exports = router;


// {
//     "name" : "vedant",
//     "email" : "ved1233445gmail.com",
//     "password": "12345678",
//     "role": "admin"
// }
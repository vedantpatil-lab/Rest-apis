const express = require("express");
const connectDB = require("./db");
const dotenv = require("dotenv");
const router = require("./routes/user.route");
const cookieParser = require("cookie-parser")

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
connectDB();

app.use(cookieParser());
app.use(express.json())

app.get('/', (req,res)=>{
    res.send("Home Page")
})

app.use('/api/auth', router)


app.listen(PORT, ()=>{
    console.log(`App is running on ${PORT}`)
})
const nodemailer = require("nodemailer")

const transport = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "vedant.patil@nimapinfotech.com",
        pass: "tasv kgdd lrow vjdt"
    }
})

exports.mailSend = (user, subject, body) => {
    const mailoptions = {
        from: "vedant.patil@nimapinfotech.com",
        to: user.email,
        subject: subject,
        text: body
    }
    transport.sendMail(mailoptions, (err, info) => {
        if (err) {
            console.error("Error Sending Email : ", err)
        } else {
            console.log("Email sent successfully !", info.response)
        }
    })
}

exports.sendResetMail = (email, token) => {
    const resetLink = `http://localhost:3000/api/auth/reset-pass/${token}`

    const mailoptions = {
        from: "vedant.patil@nimapinfotech.com",
        to: email,
        subject: "Password Reset Request !",
        html: `
            <p>Click the link below to reset your password:</p>
            <a href="${resetLink}">${resetLink}</a>
        `
    }

    transport.sendMail(mailoptions, (err, info) => {
        if (err) {
            console.error("Error Sending Email : ", err)
        } else {
            console.log("Email sent successfully !", info.response)
        }
    })
}

exports.sendOtpMail = (email, otp)=>{
    const mailOptions = {
        from: "vedant.patil@nimapinfotech.com",
        to: email,
        subject: "Password Reset OTP",
        html: `
        <h3>OTP for reset password id ${otp}</h3> <p>This otp is valid for next 5 minutes only.</p> 
        `
    }

    transport.sendMail(mailOptions, (err, info)=>{
        if(err){
            console.error("Error in sending otp.")
        }else{
            console.error("OTP sent successfully !", info.response)
        }
    })
}




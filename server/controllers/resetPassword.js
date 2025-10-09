// const User = require("../models/User")
// const mailSender = require("../utils/mailSender")
// const bcrypt = require("bcrypt")
// const crypto = require("crypto")
// exports.resetPasswordToken = async (req, res) => {
//   try {
//     const email = req.body.email
//     const user = await User.findOne({ email: email })
//     if (!user) {
//       return res.json({
//         success: false,
//         message: `This Email: ${email} is not Registered With Us Enter a Valid Email `,
//       })
//     }
//     const token = crypto.randomBytes(20).toString("hex")

//     const updatedDetails = await User.findOneAndUpdate(
//       { email: email },
//       {
//         token: token,
//         resetPasswordExpires: Date.now() + 3600000,
//       },
//       { new: true }
//     )
//     console.log("DETAILS", updatedDetails)

//     const url = `http://localhost:3000/update-password/${token}`
    

//     await mailSender(
//       email,
//       "Password Reset",
//       `Your Link for email verification is ${url}. Please click this url to reset your password.`
//     )

//     res.json({
//       success: true,
//       message:
//         "Email Sent Successfully, Please Check Your Email to Continue Further",
//     })
//   } catch (error) {
//     return res.json({
//       error: error.message,
//       success: false,
//       message: `Some Error in Sending the Reset Message`,
//     })
//   }
// }

// exports.resetPassword = async (req, res) => {
//   try {
//     const { password, confirmPassword, token } = req.body

//     if (confirmPassword !== password) {
//       return res.json({
//         success: false,
//         message: "Password and Confirm Password Does not Match",
//       })
//     }
    
//     const userDetails = await User.findOne({ token: token })
//     if (!userDetails) {
//       return res.json({
//         success: false,
//         message: "Token is Invalid",
//       })
//     }
//     if (!(userDetails.resetPasswordExpires > Date.now())) {
//   return res.json({
//     success: false,
//     message: "Token is expired, please regenerate your token",
//   })
// }

//     const encryptedPassword = await bcrypt.hash(password, 10)
//     await User.findOneAndUpdate(
//   { token: token },
//   { password: encryptedPassword, token: null, resetPasswordExpires: null },
//   { new: true }
// )

//     res.json({
//       success: true,
//       message: `Password Reset Successful`,
//     })
//   } catch (error) {
//     return res.json({
//       error: error.message,
//       success: false,
//       message: `Some Error in Updating the Password`,
//     })
//   }
// }


const User = require("../models/User")
const mailSender = require("../utils/mailSender")
const bcrypt = require("bcrypt")
const crypto = require("crypto")

// Generate Reset Password Token
exports.resetPasswordToken = async (req, res) => {
  try {
    const email = req.body.email
    const user = await User.findOne({ email })

    if (!user) {
      return res.json({
        success: false,
        message: `This Email: ${email} is not registered. Enter a valid email.`,
      })
    }

    const token = crypto.randomBytes(20).toString("hex")

    // Save token and expiry (10 minutes)
    await User.findOneAndUpdate(
      { email },
      {
        token,
        resetPasswordExpires: Date.now() + 10 * 60 * 1000, // 10 minutes
      },
      { new: true }
    )

    const url = `http://localhost:3000/update-password/${token}`

    await mailSender(
      email,
      "Password Reset",
      `Your link for password reset is: ${url}. Click this URL to reset your password.`
    )

    res.json({
      success: true,
      message: "Reset email sent successfully. Please check your inbox.",
    })
  } catch (error) {
    return res.json({
      success: false,
      message: "Error sending reset email.",
      error: error.message,
    })
  }
}

// Reset Password
exports.resetPassword = async (req, res) => {
  try {
    const { password, confirmPassword, token } = req.body

    if (password !== confirmPassword) {
      return res.json({
        success: false,
        message: "Password and Confirm Password do not match.",
      })
    }

    const user = await User.findOne({ token })

    if (!user) {
      return res.json({
        success: false,
        message: "Invalid token. Please request a new password reset.",
      })
    }

    if (user.resetPasswordExpires < Date.now()) {
      return res.json({
        success: false,
        message: "Token has expired. Please request a new password reset.",
      })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    // Update password and clear token + expiry
    await User.findOneAndUpdate(
      { token },
      { password: hashedPassword, token: null, resetPasswordExpires: null },
      { new: true }
    )

    res.json({
      success: true,
      message: "Password reset successful. You can now log in with your new password.",
    })
  } catch (error) {
    return res.json({
      success: false,
      message: "Error resetting password.",
      error: error.message,
    })
  }
}

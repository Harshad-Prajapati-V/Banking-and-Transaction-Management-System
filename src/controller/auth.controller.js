const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');
const emailServices  = require('../services/email.services');
const tokenBlacklistModel = require('../models/tokenblacklist.model');

const userRegisterController = async (req, res) => {
    const { name, email, password } = req.body;

    const isExists = await userModel.findOne({ email: email });
    if (isExists) {
        return res.status(422).json({ 
            message: 'Email already exists',
            status: 'failed'
        });
    }


    const user = await userModel.create({
        name,
        email,
        password
    });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    await emailServices.sendRegistrationEmail(user.email, user.name);

    res.cookie("token", token);
    return res.status(201).json({
        message: 'User registered successfully',
        status: 'success',
        data: user
    });

};

async function userLoginController(req, res) {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email: email }).select('+password');
    if (!user) {
        return res.status(404).json({
            message: 'User not found',
            status: 'failed'
        });
    }

    const isValidPassword = await user.matchPassword(password);
    if (!isValidPassword) {
        return res.status(401).json({
            message: 'Invalid credentials',
            status: 'failed'
        });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    res.cookie("token", token);
    return res.status(200).json({
        message: 'User logged in successfully',
        status: 'success',
        data: user
    });


}

async function userLogoutController(req, res) {
    const token = req.cookies.token;
    if (!token) {
        return res.status(400).json({
            message: 'User is  logout already ',
            status: 'failed'
        });
    }

    await tokenBlacklistModel.create({ token });

    res.clearCookie("token");
    return res.status(200).json({
        message: 'User logged out successfully',
        status: 'success'
    });
}

module.exports = { userRegisterController , userLoginController, userLogoutController };
const usermodel = require('../models/user.model');
const jwt = require('jsonwebtoken');
const tokenBlacklistModel = require('../models/tokenblacklist.model');
require("dotenv").config();


async function authMiddleware(req, res, next) {
    const token = req.cookies.token;
    if (!token) {
        return res.status(401).json({
            message: 'Unauthorized',
            status: 'failed'
        });
    }
    const isBlacklisted = await tokenBlacklistModel.findOne({ token })

    if (isBlacklisted) {
        return res.status(401).json({
            message: "Unauthorized access, token is invalid"
        })
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await usermodel.findById(decoded.id);
        req.user = user;
        return next();
    }
    catch (error) {
        return res.status(401).json({
            message: 'Unauthorized',
            status: 'failed'
        });
    }
}

async function authSystemUserMiddleware(req, res, next) {
    const token = req.cookies.token;
    if (!token) {
        return res.status(401).json({
            message: 'Unauthorized',
            status: 'failed'
        });
    }

    const blacklistedToken = await tokenBlacklistModel.findOne({ token: req.cookies.token });
    if (blacklistedToken) {
        return res.status(401).json({
            message: 'Token is blacklisted',
            status: 'failed'
        });
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await usermodel.findById(decoded.id).select('+systemUser');

        if(!user.systemUser || !user){
            return res.status(403).json({
                message: 'Forbidden',
                status: 'failed'
            });
        }
        req.user = user;
        return next();
    }catch (error) {
        return res.status(401).json({
            message: 'Unauthorized',
            status: 'failed'
        });
    }
        
}


module.exports = { authMiddleware, authSystemUserMiddleware };
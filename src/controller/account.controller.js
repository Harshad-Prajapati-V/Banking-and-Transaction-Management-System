const accountModel = require('../models/account.model');



async function createAccountController(req, res) {

    const user = req.user;

    const account = await accountModel.create({
        user: user._id,
    });

    res.status(201).json({
        message: 'Account created successfully',
        account
    })

}

async function getAccountController(req, res) {
    const user = req.user;

    const account = await accountModel.findOne({
        user: user._id
    });

    res.status(200).json({
        message: 'Account fetched successfully',
        account
    })
}

async function getAccountBalanceController(req, res) {
    const { accountId } = req.params;

    const account = await accountModel.findOne({
        _id: accountId,
        user: req.user._id
    });

    if (!account) {
        return res.status(404).json({
            message: 'Account not found'
        });
    }

    const balance = await account.getbalance();

    res.status(200).json({
        message: 'Account balance fetched successfully',
        balance
    });
}


module.exports = { createAccountController, getAccountController, getAccountBalanceController };
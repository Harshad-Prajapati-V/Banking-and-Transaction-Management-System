const transactionModel = require("../models/transaction.model");
const transactionDetailModel = require("../models/transactiondetail.model");
const accountModel = require("../models/account.model");
const emailservices = require("../services/email.services");
const mongoose = require("mongoose");

async function createTransaction(req, res){
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message: "Please provide all required fields"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        _id: fromAccount
    }) 

    const toUserAccount = await accountModel.findOne({
        _id: toAccount
    })

    if (!fromUserAccount || !toUserAccount) {
        return res.status(404).json({
            message: "Account not found"
        })
    }

    const isTransactionAlreadyExists = await transactionModel.findOne({
        indempotencyKey: idempotencyKey
    
    })

    if(isTransactionAlreadyExists){
        if(isTransactionAlreadyExists.status === "SUCCESS"){
            return res.status(200).json({
                message: "Transaction already processed",
                transaction: isTransactionAlreadyExists
            })
        }
        if(isTransactionAlreadyExists.status === "FAILED"){
            return res.status(400).json({
                message: "Transaction already failed",
                transaction: isTransactionAlreadyExists
            })
        }
        if(isTransactionAlreadyExists.status === "PENDING"){
            return res.status(202).json({
                message: "Transaction is still pending",
                transaction: isTransactionAlreadyExists
            })
        }
    }

    if(fromUserAccount){
        if(fromUserAccount.status !== "ACTIVE"){
            return res.status(400).json({
                message: "From account is not active"
            })
        }
    }
    if(toUserAccount){
        if(toUserAccount.status !== "ACTIVE"){
            return res.status(400).json({
                message: "To account is not active"
            })
        }
    }


    const balance = await fromUserAccount.getbalance();

    if(balance < amount){
        return res.status(400).json({
            message: `Insufficient balance. Current balance: ${balance}` 
        })
   }
   try{

   const session = await transactionModel.startSession();
   session.startTransaction();
   
   let transaction = await transactionModel.create([{
        fromAccount,
        toAccount,
        amount,
        idempotencyKey,
        status: "PENDING"
   }], { session });

   await transactionDetailModel.create([{
        account: fromAccount,
        transaction: transaction._id,
        type: "DEBIT",
        amount
   }], { session });

   await transactionDetailModel.create([{
        account: toAccount,
        transaction: transaction._id,
        type: "CREDIT",
        amount
   }], { session });

   await transactionModel.findByIdAndUpdate(
    {_id: transaction._id},
    { status: "SUCCESS" }, 
    { session });

   await session.commitTransaction();
   session.endSession();
   
}catch (error) {
    return res.status(500).json({
        message: "Transaction failed",
        error: error.message
    })
}


   await emailservices.sendTransactionEmail(fromUserAccount.user, fromUserAccount.name, `You have sent ${amount} to account ${toAccount}`);

   return res.status(200).json({
        message: "Transaction successful",
        transaction: transaction
   })

}

async function createInitialFundTransaction(req, res){
    const { toAccount, amount, idempotencyKey } = req.body;

    if(!toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message: "Please provide all required fields"
        })
    }

    const toUserAccount = await accountModel.findOne({
        _id: toAccount
    })

    if (!toUserAccount) {
        return res.status(404).json({
            message: "Account not found"
        })
    }
     

    const fromUserAccount = await accountModel.findOne({
        user: req.user._id

    })


    if (!fromUserAccount) {
        return res.status(404).json({
            message: "System account not found"
        })
    }


    const session = await transactionModel.startSession();
    session.startTransaction();

    const transaction = new transactionModel({
        fromAccount: fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status: "PENDING"
    });

    await transactionDetailModel.create([{
        account: fromUserAccount._id,
        amount,
        transaction: transaction._id,
        type: "DEBIT",
    }], { session });

    await transactionDetailModel.create([{
        account: toAccount,
        transaction: transaction._id,
        type: "CREDIT",
        amount
    }], { session });

    transaction.status = "SUCCESS";
    await transaction.save({ session });

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
        message: "Initial fund transaction successful",
        transaction: transaction
    })
}



 module.exports = {
    createTransaction,
    createInitialFundTransaction,
 }


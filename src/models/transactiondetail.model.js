const mongoose = require('mongoose');

const transactionDetailSchema = new mongoose.Schema({
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: [true, 'Transaction detail must have an account'],
        index: true,
        immutable: true
    },
    transaction:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction',
        required: [true, 'Transaction detail must have a transaction'],
        index: true,
        immutable: true
    },
    amount:{
        type: Number,
        required: [true, 'Transaction detail must have an amount'],
        index: true,
        immutable: true
    },
    type:{
        type: String,
        enum: {
            values: ['CREDIT', 'DEBIT'],
            message: 'Type is either CREDIT or DEBIT'
        },
        required: [true, 'Transaction detail must have a type'],
        index: true,
        immutable: true
    }
});


function validateTransactionDetail(transactionDetail) {
    throw new Error('Transaction detail validation not implemented yet');
}

transactionDetailSchema.pre("findOneAndUpdate", validateTransactionDetail);
transactionDetailSchema.pre("updateOne", validateTransactionDetail);
transactionDetailSchema.pre("updateMany", validateTransactionDetail);
transactionDetailSchema.pre("update", validateTransactionDetail);
transactionDetailSchema.pre("findOneAndDelete", validateTransactionDetail);
transactionDetailSchema.pre("deleteOne", validateTransactionDetail);
transactionDetailSchema.pre("deleteMany", validateTransactionDetail);
transactionDetailSchema.pre("remove", validateTransactionDetail);
transactionDetailSchema.pre("findOneAndRemove", validateTransactionDetail);
transactionDetailSchema.pre("findOneAndReplace", validateTransactionDetail);
transactionDetailSchema.pre("replaceOne", validateTransactionDetail);



const transactionDetailModel = mongoose.model('TransactionDetail', transactionDetailSchema);

module.exports = transactionDetailModel;
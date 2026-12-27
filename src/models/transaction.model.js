const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
    fromAccount:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Account",
        required: [true, "transaction must have a from account"],
        index: true
    },
    toAccount:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Account",
        required: [true, "transaction must have a to account"],
        index: true,
    },
    amount:{
        type: Number,
        required: [true, "transaction must have an amount"],
        index: true,
    },
    status:{
        type: String,
        enum: {
            values: ['PENDING', 'SUCCESS', 'FAILED'],
            message: 'Status is either PENDING, SUCCESS or FAILED'    
    },
    default: "PENDING"
    },
    idempotencyKey:{
        type: String,
        required: [true, "transaction must have an idempotency key"],
        index: true,
        unique: true
    }

},
{
    timestamps:true
})
const transactionModel = mongoose.model("Transaction",transactionSchema);

module.exports = transactionModel;
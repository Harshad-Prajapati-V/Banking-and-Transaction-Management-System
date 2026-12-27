const mongoose = require('mongoose');


const accountSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        index: true,
        require: true
    },
    status: {
        type: String,
        enum: {
            values: ['ACTIVE', 'FROZEN', 'INACTIVE'],
            message: 'Status is either ACTIVE, FROZEN or INACTIVE'
        },
        default: 'ACTIVE'
    },
    currency:{
        type:String,
        required:[true,'Please add a currency'],
        default:"INR"
    }
},{
    timestamps:true
});

accountSchema.index({ user: 1, status: 1 });

accountSchema.methods.getbalance = async function() {

    const balanceData = await mongoose.model('TransactionDetail').aggregate([
        {
            $match: {account: this._id}
        },
        {
            $group: {
                _id: null,
                totalDebits: 
                { $sum: {
                        $cond: [{ $eq: ["$type", "DEBIT"] }, "$amount", 0] } },
                totalCredits: 
                { $sum: {
                        $cond: [{ $eq: ["$type", "CREDIT"] }, "$amount", 0] } }     
            } 
            
        },{
         $project: {
            _id:0,
            balance:{ $subtract:[ "$totalCredits" , "$totalDebits"]}
         }
        }
    ]);

   if (balanceData.length === 0) {
    return 0;
   }

   return balanceData[0].balance

};

const accountModel = mongoose.model('Account', accountSchema);


module.exports = accountModel;
const mongose = require('mongoose');
const bcrypt = require('bcrypt');


const userSchema = new mongose.Schema({
    name:{
        type:String,
        required:[  true, 'Please add a name']

    },
    email:{
        type:String,
        required:[  true, 'Please add an email'],
        unique:[true, 'Email already exists'],
        trim:true,
        lowercase:true,
        match:[/^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/, 'Please add a valid email']
    },
    password:{
        type:String,
        required:[  true, 'Please add a password'],
        minlength:[6, 'Password must be at least 6 characters'],
        secure:false
    },
    systemUser:{    
        type:Boolean,
        default:false,
        immutable:true,
        select:false
    }


},{
    timestamps:true
})

userSchema.pre('save', async function(next){
    if(!this.isModified('password')){
       return
    }

    const hash = await bcrypt.hash(this.password, 10);
    this.password = hash;
    return 
})

userSchema.methods.matchPassword = async function(password){
    return await bcrypt.compare(password, this.password);
}

const userModel = mongose.model('User', userSchema);

module.exports = userModel;
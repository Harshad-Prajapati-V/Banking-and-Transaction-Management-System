const dns = require("node:dns"); dns.setServers(["8.8.8.8", "1.1.1.1"]);
require('dotenv').config();

const mongose = require('mongoose');


function connectDB() {
    mongose.connect(process.env.MONGO_URI)
        .then(() => {
            console.log('MongoDB connected');
        })
        .catch((err) => {
            console.log('MongoDB connection error:', err);
            process.exit(1);
        })

}

module.exports = connectDB;
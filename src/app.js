const express = require('express');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/auth.routes');
const accountRoutes = require('./routes/account.routes');
const transactionRoutes = require('./routes/transaction.routes');


const app = express();

app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => {
    res.send('Welcome to the Transaction API');
});

app.use('/api/auth', authRoutes);
app.use('/api/account', accountRoutes);
app.use("/api/transaction", transactionRoutes);




module.exports = app;
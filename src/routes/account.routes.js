const express = require('express');
const AccountController = require('../controller/account.controller');
const AuthMiddleware = require('../middleware/auth.middleware');


const router = express.Router();

router.post('/',AuthMiddleware.authMiddleware, AccountController.createAccountController);
router.get('/',AuthMiddleware.authMiddleware, AccountController.getAccountController);
router.get('/balance/:accountId',AuthMiddleware.authMiddleware, AccountController.getAccountBalanceController);

module.exports = router;    
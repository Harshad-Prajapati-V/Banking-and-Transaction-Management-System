const authMiddleware = require("../middleware/auth.middleware");
const transactionController = require("../controller/transaction.controller");
const { Router } = require("express");
const transactionRouter = Router();



transactionRouter.post("/",authMiddleware.authMiddleware, transactionController.createTransaction);

transactionRouter.post("/system/initialFund",authMiddleware.authSystemUserMiddleware, transactionController.createInitialFundTransaction);

module.exports = transactionRouter;
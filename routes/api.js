const express = require("express");
const apiController = require("../controllers/api");
const router = express.Router();

router.get(["/book/:bid", "/search/:query", "/:endpoint"], apiController);

module.exports = router;

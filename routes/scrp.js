const express = require("express");
const scrpController = require("../controllers/scrp");
const router = express.Router();

router.get("/:list", scrpController);

module.exports = router;
 
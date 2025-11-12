const express = require("express");
const tstController = require("../controllers/tst");
const router = express.Router();

router.get("/:tst", tstController);

module.exports = router;

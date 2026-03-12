const express = require('express');
const router = express.Router();
const summaryController = require('../../controllers/smartandon/summary.controller');

router.get('/ltr-summary', summaryController.getLTRSummary);
router.get('/ltr-sltr-summary', summaryController.getLTRSLTRSummary);

module.exports = router;
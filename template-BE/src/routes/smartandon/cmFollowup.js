const express = require('express');
const router = express.Router();
const controller = require('../../controllers/smartandon/cmFollowup.controller');

router.get('/cmFollowup', controller.getFollowups);
router.get('/cm-followup', controller.getFollowups);

module.exports = router;

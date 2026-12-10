const express = require('express');
const { getOverview, getPricing } = require('../controllers/analyticsController');

const router = express.Router();

router.get('/overview', getOverview);
router.get('/pricing', getPricing);

module.exports = router;

const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { calculate, compareCosts } = require('../controllers/simulatorController');

const router = express.Router();

// Rules shared by both endpoints. toInt() turns "1000" into 1000.
const workloadRules = [
  body('inputTokens').isInt({ min: 0 }).withMessage('Input tokens must be a whole number, 0 or more').toInt(),
  body('outputTokens').isInt({ min: 0 }).withMessage('Output tokens must be a whole number, 0 or more').toInt(),
  body('requestsPerDay').isInt({ min: 0 }).withMessage('Requests per day must be a whole number, 0 or more').toInt(),
  body('days').isInt({ min: 1 }).withMessage('Number of days must be a whole number, 1 or more').toInt(),
];

router.post(
  '/calculate',
  [body('modelId').isMongoId().withMessage('A valid modelId is required'), ...workloadRules],
  validate,
  calculate
);

router.post(
  '/compare',
  [
    body('modelIds').isArray({ min: 2, max: 4 }).withMessage('Pick between 2 and 4 models'),
    body('modelIds.*').isMongoId().withMessage('Every model id must be valid'),
    ...workloadRules,
  ],
  validate,
  compareCosts
);

module.exports = router;

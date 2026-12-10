const express = require('express');
const mongoose = require('mongoose');
const { query, param } = require('express-validator');
const validate = require('../middleware/validate');
const { getModels, getCapabilities, getModelById, compareModels } = require('../controllers/modelController');

const router = express.Router();

const listRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a whole number of 1 or more'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be between 1 and 100'),
  query('sort').optional().isIn(['name', 'inputPrice', 'outputPrice']).withMessage('sort must be name, inputPrice or outputPrice'),
  query('order').optional().isIn(['asc', 'desc']).withMessage('order must be asc or desc'),
  query('search').optional().isLength({ max: 100 }).withMessage('search is too long'),
];

const compareRules = [
  query('ids')
    .notEmpty()
    .withMessage('ids is required, e.g. ?ids=id1,id2')
    .bail()
    .custom((value) => {
      const ids = String(value).split(',');
      if (ids.length < 2 || ids.length > 4) {
        throw new Error('Pick between 2 and 4 models to compare');
      }
      if (new Set(ids).size !== ids.length) {
        throw new Error('Model ids must be different from each other');
      }
      if (!ids.every((id) => mongoose.isObjectIdOrHexString(id))) {
        throw new Error('One or more model ids are invalid');
      }
      return true;
    }),
];

// Order matters: fixed paths must come before "/:id"
router.get('/', listRules, validate, getModels);
router.get('/capabilities', getCapabilities);
router.get('/compare', compareRules, validate, compareModels);
router.get('/:id', param('id').isMongoId().withMessage('Invalid model id'), validate, getModelById);

module.exports = router;

const express = require('express');
const { param } = require('express-validator');
const validate = require('../middleware/validate');
const { getProviders, getProviderById } = require('../controllers/providerController');

const router = express.Router();

router.get('/', getProviders);
router.get('/:id', param('id').isMongoId().withMessage('Invalid provider id'), validate, getProviderById);

module.exports = router;

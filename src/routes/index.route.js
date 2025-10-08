const router = require('express').Router();
const EmailRoute = require('./email.route');

router.use('/email', EmailRoute);

module.exports = router;
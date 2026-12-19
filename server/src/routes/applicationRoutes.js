const router = require('express').Router();
const c = require('../controllers/applicationController');

router.get('/stats', c.getStats); // must be declared before '/:id'
router.route('/').get(c.listApplications).post(c.createApplication);
router.route('/:id').get(c.getApplication).put(c.updateApplication).delete(c.deleteApplication);
router.patch('/:id/status', c.updateStatus);

module.exports = router;

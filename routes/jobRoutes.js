const express = require('express');
const router = express.Router();
const { createJob, getJobs, applyToJob, getJobApplicants, updateApplicantStatus, getMyApplications } = require('../controllers/jobController');
const { protect } = require('../middleware/authMiddleware');

router.get('/myapplications', protect, getMyApplications);
router.route('/').post(protect, createJob).get(getJobs);
router.route('/:id/apply').post(protect, applyToJob);
router.route('/:id/applicants').get(protect, getJobApplicants);
router.route('/:id/applicants/:applicantId').put(protect, updateApplicantStatus);

module.exports = router;

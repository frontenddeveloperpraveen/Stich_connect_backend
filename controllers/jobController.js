const Job = require('../models/jobModel');

// @desc    Create a new job
// @route   POST /api/jobs
// @access  Private
const createJob = async (req, res) => {
  try {
    const { title, description, budget, deadline, location } = req.body;

    const job = new Job({
      postedBy: req.user._id,
      title,
      description,
      budget: Number(budget),
      deadline,
      location
    });

    const createdJob = await job.save();
    res.status(201).json(createdJob);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all jobs
// @route   GET /api/jobs
// @access  Public
const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find({}).populate('postedBy', 'name rating');
    res.json(jobs);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Apply to a job
// @route   POST /api/jobs/:id/apply
// @access  Private
const applyToJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (job) {
      const alreadyApplied = job.applicants.find(
        (a) => a.user.toString() === req.user._id.toString()
      );

      if (alreadyApplied) {
        res.status(400).json({ message: 'Already applied for this job' });
        return;
      }

      const applicant = {
        user: req.user._id,
        status: 'Pending',
      };

      job.applicants.push(applicant);
      await job.save();
      res.status(201).json({ message: 'Applied successfully' });
    } else {
      res.status(404).json({ message: 'Job not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get applicants for a job
// @route   GET /api/jobs/:id/applicants
// @access  Private
const getJobApplicants = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('applicants.user', 'name email contact');

    if (job) {
      if (job.postedBy.toString() !== req.user._id.toString()) {
        res.status(401).json({ message: 'Not authorized' });
        return;
      }
      res.json(job.applicants);
    } else {
      res.status(404).json({ message: 'Job not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update applicant status
// @route   PUT /api/jobs/:id/applicants/:applicantId
// @access  Private
const updateApplicantStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const job = await Job.findById(req.params.id);

    if (job) {
      if (job.postedBy.toString() !== req.user._id.toString()) {
        res.status(401).json({ message: 'Not authorized' });
        return;
      }

      const applicant = job.applicants.find(
        (a) => a._id.toString() === req.params.applicantId.toString()
      );

      if (applicant) {
        applicant.status = status;
        await job.save();
        res.json({ message: 'Status updated' });
      } else {
        res.status(404).json({ message: 'Applicant not found' });
      }
    } else {
      res.status(404).json({ message: 'Job not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getMyApplications = async (req, res) => {
  try {
    const jobs = await Job.find({ 'applicants.user': req.user._id })
      .populate('postedBy', 'name shopName contact email address');
    
    console.log(`Found ${jobs.length} jobs for user ${req.user._id}`);

    const applications = jobs.map(job => {
      const myApp = job.applicants.find(a => a.user.toString() === req.user._id.toString());
      if (!myApp) return null;
      
      return {
        jobId: job._id,
        title: job.title,
        status: myApp.status,
        appliedAt: myApp.appliedAt,
        postedBy: job.postedBy,
        budget: job.budget,
        description: job.description,
        offerLetter: myApp.status === 'Approved' ? {
          date: myApp.updatedAt || new Date(),
          content: `Dear ${req.user.name},\n\nWe are pleased to offer you the position for '${job.title}'. We were impressed with your application and believe your skills will be a great asset.`,
          terms: `Budget: ₹${job.budget}\nLocation: ${job.location || 'As specified'}\nDeadline: ${job.deadline ? new Date(job.deadline).toLocaleDateString() : 'N/A'}`,
          shopName: job.postedBy.shopName || job.postedBy.name,
          contact: job.postedBy.contact
        } : null
      };
    }).filter(app => app !== null);
    
    console.log(`Returning ${applications.length} applications`);
    res.json(applications);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = { createJob, getJobs, applyToJob, getJobApplicants, updateApplicantStatus, getMyApplications };

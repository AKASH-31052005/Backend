const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
    getCandidates,
    getCandidate,
    createCandidate,
    updateCandidate,
    updateCandidateStatus,
    deleteCandidate,
    getCandidateStats
} = require('../controllers/candidateController');

const { protect, authorize } = require('../middleware/auth');

// Validation rules
const createCandidateValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Candidate name is required')
        .isLength({ max: 100 })
        .withMessage('Name cannot be more than 100 characters'),
    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email is required')
        .isEmail()
        .withMessage('Please provide a valid email'),
    body('phone')
        .trim()
        .notEmpty()
        .withMessage('Phone number is required'),
    body('position')
        .trim()
        .notEmpty()
        .withMessage('Position is required'),
    body('experience')
        .notEmpty()
        .withMessage('Experience is required')
        .isNumeric()
        .withMessage('Experience must be a number'),
    body('skills')
        .notEmpty()
        .withMessage('At least one skill is required')
];

const updateCandidateValidation = [
    body('name')
        .optional()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Name cannot be more than 100 characters'),
    body('phone')
        .optional()
        .trim(),
    body('position')
        .optional()
        .trim(),
    body('experience')
        .optional()
        .isNumeric()
        .withMessage('Experience must be a number')
];

const updateStatusValidation = [
    body('status')
        .notEmpty()
        .withMessage('Status is required')
        .isIn(['SHORTLISTED', 'REJECTED'])
        .withMessage('Status must be either SHORTLISTED or REJECTED'),
    body('notes')
        .optional()
        .trim()
];

// All routes are protected
router.use(protect);

// Routes accessible by both RECRUITER and HR
router.get('/', authorize('RECRUITER', 'HR'), getCandidates);
router.get('/stats', authorize('RECRUITER', 'HR'), getCandidateStats);
router.get('/:id', authorize('RECRUITER', 'HR'), getCandidate);

// Routes for creating and updating candidates (RECRUITER and HR)
router.post('/', authorize('RECRUITER', 'HR'), createCandidateValidation, createCandidate);
router.put('/:id', authorize('RECRUITER', 'HR'), updateCandidateValidation, updateCandidate);

// Routes for status updates and deletion (HR only)
router.put('/:id/status', authorize('HR'), updateStatusValidation, updateCandidateStatus);
router.delete('/:id', authorize('HR'), deleteCandidate);

module.exports = router;

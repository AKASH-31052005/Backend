const Candidate = require('../models/Candidate');
const { validationResult } = require('express-validator');

// @desc    Get all candidates
// @route   GET /api/candidates
// @access  Private (RECRUITER, HR)
exports.getCandidates = async (req, res, next) => {
    try {
        const { status, position, search, page = 1, limit = 10 } = req.query;

        // Build query
        let query = {};

        if (status) {
            query.status = status;
        }

        if (position) {
            query.position = { $regex: position, $options: 'i' };
        }

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { position: { $regex: search, $options: 'i' } }
            ];
        }

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const candidates = await Candidate.find(query)
            .sort({ appliedAt: -1 })
            .skip(skip)
            .limit(parseInt(limit))
            .populate('statusHistory.changedBy', 'name email');

        const total = await Candidate.countDocuments(query);

        res.status(200).json({
            success: true,
            count: candidates.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            data: candidates
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single candidate
// @route   GET /api/candidates/:id
// @access  Private (RECRUITER, HR)
exports.getCandidate = async (req, res, next) => {
    try {
        const candidate = await Candidate.findById(req.params.id)
            .populate('statusHistory.changedBy', 'name email');

        if (!candidate) {
            return res.status(404).json({
                success: false,
                message: 'Candidate not found'
            });
        }

        res.status(200).json({
            success: true,
            data: candidate
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create new candidate
// @route   POST /api/candidates
// @access  Private (RECRUITER)
exports.createCandidate = async (req, res, next) => {
    try {
        // Check for validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { name, email, phone, position, experience, skills, resumeUrl } = req.body;

        // Check if candidate with email already exists
        const existingCandidate = await Candidate.findOne({ email });
        if (existingCandidate) {
            return res.status(400).json({
                success: false,
                message: 'A candidate with this email already exists'
            });
        }

        // Create candidate with initial status history
        const candidate = await Candidate.create({
            name,
            email,
            phone,
            position,
            experience,
            skills: Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim()),
            resumeUrl,
            status: 'APPLIED',
            statusHistory: [{
                status: 'APPLIED',
                changedBy: req.user.id,
                changedAt: new Date(),
                notes: 'Application received'
            }]
        });

        res.status(201).json({
            success: true,
            data: candidate
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update candidate status
// @route   PUT /api/candidates/:id/status
// @access  Private (RECRUITER only)
exports.updateCandidateStatus = async (req, res, next) => {
    try {
        const { status, notes } = req.body;

        // Validate status value
        const validStatuses = ['SHORTLISTED', 'REJECTED'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Status must be SHORTLISTED or REJECTED'
            });
        }

        const candidate = await Candidate.findById(req.params.id);

        if (!candidate) {
            return res.status(404).json({
                success: false,
                message: 'Candidate not found'
            });
        }

        // Check if status transition is valid
        if (!candidate.canTransitionTo(status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot transition from ${candidate.status} to ${status}. Only APPLIED candidates can be SHORTLISTED or REJECTED.`
            });
        }

        // Update status
        candidate.status = status;
        candidate.statusHistory.push({
            status,
            changedBy: req.user.id,
            changedAt: new Date(),
            notes: notes || `Status changed to ${status}`
        });

        await candidate.save();

        // Populate the response
        await candidate.populate('statusHistory.changedBy', 'name email');

        res.status(200).json({
            success: true,
            message: `Candidate status updated to ${status}`,
            data: candidate
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update candidate details
// @route   PUT /api/candidates/:id
// @access  Private (RECRUITER)
exports.updateCandidate = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        let candidate = await Candidate.findById(req.params.id);

        if (!candidate) {
            return res.status(404).json({
                success: false,
                message: 'Candidate not found'
            });
        }

        // Only allow updating certain fields (not status)
        const { name, phone, position, experience, skills, resumeUrl } = req.body;

        const updateData = {};
        if (name) updateData.name = name;
        if (phone) updateData.phone = phone;
        if (position) updateData.position = position;
        if (experience !== undefined) updateData.experience = experience;
        if (skills) updateData.skills = Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim());
        if (resumeUrl) updateData.resumeUrl = resumeUrl;

        candidate = await Candidate.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).populate('statusHistory.changedBy', 'name email');

        res.status(200).json({
            success: true,
            data: candidate
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete candidate
// @route   DELETE /api/candidates/:id
// @access  Private (RECRUITER)
exports.deleteCandidate = async (req, res, next) => {
    try {
        const candidate = await Candidate.findById(req.params.id);

        if (!candidate) {
            return res.status(404).json({
                success: false,
                message: 'Candidate not found'
            });
        }

        await candidate.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Candidate deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get candidate statistics
// @route   GET /api/candidates/stats
// @access  Private (RECRUITER, HR)
exports.getCandidateStats = async (req, res, next) => {
    try {
        const stats = await Candidate.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const totalCandidates = await Candidate.countDocuments();

        // Format stats
        const formattedStats = {
            total: totalCandidates,
            applied: 0,
            shortlisted: 0,
            rejected: 0
        };

        stats.forEach(stat => {
            formattedStats[stat._id.toLowerCase()] = stat.count;
        });

        res.status(200).json({
            success: true,
            data: formattedStats
        });
    } catch (error) {
        next(error);
    }
};

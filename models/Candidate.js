const mongoose = require('mongoose');

const CandidateSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide candidate name'],
        trim: true,
        maxlength: [100, 'Name cannot be more than 100 characters']
    },
    email: {
        type: String,
        required: [true, 'Please provide candidate email'],
        unique: true,
        lowercase: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Please provide a valid email'
        ]
    },
    phone: {
        type: String,
        required: [true, 'Please provide phone number'],
        maxlength: [20, 'Phone number cannot be more than 20 characters']
    },
    position: {
        type: String,
        required: [true, 'Please provide position applied for'],
        trim: true
    },
    experience: {
        type: Number,
        required: [true, 'Please provide years of experience'],
        min: [0, 'Experience cannot be negative']
    },
    skills: {
        type: [String],
        required: [true, 'Please provide at least one skill']
    },
    resumeUrl: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['APPLIED', 'SHORTLISTED', 'REJECTED'],
        default: 'APPLIED'
    },
    statusHistory: [{
        status: {
            type: String,
            enum: ['APPLIED', 'SHORTLISTED', 'REJECTED']
        },
        changedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        changedAt: {
            type: Date,
            default: Date.now
        },
        notes: String
    }],
    appliedAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Validate status transitions
CandidateSchema.methods.canTransitionTo = function (newStatus) {
    const currentStatus = this.status;

    // Define valid transitions
    const validTransitions = {
        'APPLIED': ['SHORTLISTED', 'REJECTED'],
        'SHORTLISTED': [], // Final state - no further transitions
        'REJECTED': []     // Final state - no further transitions
    };

    return validTransitions[currentStatus].includes(newStatus);
};

// Update timestamp on save
CandidateSchema.pre('save', function () {
    this.updatedAt = Date.now();
});

module.exports = mongoose.model('Candidate', CandidateSchema);

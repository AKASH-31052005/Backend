const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Candidate = require('./models/Candidate');

// Load env vars
dotenv.config();

// Connect to DB
mongoose.connect(process.env.MONGODB_URI);

// Sample Users
const users = [
    {
        name: 'HR Manager',
        email: 'akashnatarajan3105@gmail.com',
        password: '31MAY2005',
        role: 'HR'
    },
    {
        name: 'John Recruiter',
        email: 'recruiter@company.com',
        password: 'password123',
        role: 'RECRUITER'
    },
    {
        name: 'Sarah Recruiter',
        email: 'sarah.recruiter@company.com',
        password: 'password123',
        role: 'RECRUITER'
    }
];

// Sample Candidates
const candidates = [
    {
        name: 'Alice Johnson',
        email: 'alice.johnson@email.com',
        phone: '+1-555-0101',
        position: 'Frontend Developer',
        experience: 3,
        skills: ['React', 'JavaScript', 'CSS', 'HTML', 'TypeScript'],
        status: 'APPLIED',
        resumeUrl: 'https://example.com/resumes/alice.pdf'
    },
    {
        name: 'Bob Smith',
        email: 'bob.smith@email.com',
        phone: '+1-555-0102',
        position: 'Backend Developer',
        experience: 5,
        skills: ['Node.js', 'Python', 'MongoDB', 'PostgreSQL', 'Docker'],
        status: 'APPLIED',
        resumeUrl: 'https://example.com/resumes/bob.pdf'
    },
    {
        name: 'Carol Williams',
        email: 'carol.williams@email.com',
        phone: '+1-555-0103',
        position: 'Full Stack Developer',
        experience: 4,
        skills: ['React', 'Node.js', 'MongoDB', 'AWS', 'GraphQL'],
        status: 'APPLIED',
        resumeUrl: 'https://example.com/resumes/carol.pdf'
    },
    {
        name: 'David Brown',
        email: 'david.brown@email.com',
        phone: '+1-555-0104',
        position: 'DevOps Engineer',
        experience: 6,
        skills: ['Kubernetes', 'Docker', 'Jenkins', 'AWS', 'Terraform'],
        status: 'APPLIED',
        resumeUrl: 'https://example.com/resumes/david.pdf'
    },
    {
        name: 'Emma Davis',
        email: 'emma.davis@email.com',
        phone: '+1-555-0105',
        position: 'UI/UX Designer',
        experience: 2,
        skills: ['Figma', 'Adobe XD', 'Sketch', 'CSS', 'User Research'],
        status: 'APPLIED',
        resumeUrl: 'https://example.com/resumes/emma.pdf'
    },
    {
        name: 'Frank Miller',
        email: 'frank.miller@email.com',
        phone: '+1-555-0106',
        position: 'Data Scientist',
        experience: 4,
        skills: ['Python', 'Machine Learning', 'TensorFlow', 'SQL', 'R'],
        status: 'APPLIED',
        resumeUrl: 'https://example.com/resumes/frank.pdf'
    },
    {
        name: 'Grace Taylor',
        email: 'grace.taylor@email.com',
        phone: '+1-555-0107',
        position: 'Frontend Developer',
        experience: 1,
        skills: ['React', 'Vue.js', 'JavaScript', 'SASS', 'Webpack'],
        status: 'APPLIED',
        resumeUrl: 'https://example.com/resumes/grace.pdf'
    },
    {
        name: 'Henry Wilson',
        email: 'henry.wilson@email.com',
        phone: '+1-555-0108',
        position: 'Backend Developer',
        experience: 7,
        skills: ['Java', 'Spring Boot', 'Microservices', 'Kafka', 'Redis'],
        status: 'APPLIED',
        resumeUrl: 'https://example.com/resumes/henry.pdf'
    }
];

// Import data into DB
const importData = async () => {
    try {
        // Clear existing data
        await User.deleteMany();
        await Candidate.deleteMany();

        // Create users
        // NOTE: User creation triggers pre-save hooks
        const createdUsers = await User.create(users);
        console.log('Users created:');
        createdUsers.forEach(user => {
            console.log(`  - ${user.name} (${user.email}) - Role: ${user.role}`);
        });

        // Get recruiter ID for status history
        const recruiter = createdUsers.find(u => u.role === 'RECRUITER');

        // Add status history to candidates
        const candidatesWithHistory = candidates.map(candidate => ({
            ...candidate,
            statusHistory: [{
                status: 'APPLIED',
                changedBy: recruiter._id,
                changedAt: new Date(),
                notes: 'Application received'
            }]
        }));

        // Create candidates
        const createdCandidates = await Candidate.create(candidatesWithHistory);
        console.log(`\n${createdCandidates.length} candidates created successfully!`);

        console.log('\n=== Login Credentials ===');
        console.log('HR Account:');
        console.log('  Email: akashnatarajan3105@gmail.com');
        console.log('  Password: 31MAY2005');
        console.log('\nRecruiter Account:');
        console.log('  Email: recruiter@company.com');
        console.log('  Password: password123');

        process.exit();
    } catch (error) {
        console.error('\n--- IMPORT DATA FAILED ---');
        console.error(error); // Log the full object
        console.error('\n--- STACK TRACE ---');
        console.error(error.stack);
        process.exit(1);
    }
};

// Delete data from DB
const deleteData = async () => {
    try {
        await User.deleteMany();
        await Candidate.deleteMany();
        console.log('Data deleted successfully!');
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

// Run based on command line argument
if (process.argv[2] === '-d') {
    deleteData();
} else {
    importData();
}

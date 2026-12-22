const express = require('express');
const jwt = require('jsonwebtoken');
const Workspace = require('../models/Workspace');
const User = require('../models/User');

const router = express.Router();

const generateToken = (user) => {
    return jwt.sign(
        {
            userId: user._id.toString(),
            role: user.role,
            workspaceId: user.workspaceId.toString(),
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

const createSlug = (name) => {
    const base = name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    const suffix = Math.random().toString(36).substring(2, 7);
    return `${base || 'workspace'}-${suffix}`;
};

// POST /api/auth/register — Creates a new Workspace + first User as admin
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, workspaceName } = req.body;

        if (!name || !email || !password || !workspaceName) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(409).json({ message: 'Email is already registered.' });
        }

        const workspace = await Workspace.create({
            name: workspaceName,
            slug: createSlug(workspaceName),
        });

        const user = await User.create({
            name,
            email: email.toLowerCase(),
            password,
            role: 'admin',
            workspaceId: workspace._id,
        });

        workspace.createdBy = user._id;
        await workspace.save();

        const token = generateToken(user);

        return res.status(201).json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                workspaceId: workspace._id,
                workspaceName: workspace.name,
            },
        });
    } catch (error) {
        console.error('Register error:', error);
        return res.status(500).json({ message: 'Server error during registration.' });
    }
});

// POST /api/auth/login — Verifies credentials and returns JWT
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required.' });
        }

        const user = await User.findOne({ email: email.toLowerCase() })
            .select('+password')
            .populate('workspaceId', 'name');

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const token = generateToken({
            _id: user._id,
            role: user.role,
            workspaceId: user.workspaceId._id,
        });

        return res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                workspaceId: user.workspaceId._id,
                workspaceName: user.workspaceId.name,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ message: 'Server error during login.' });
    }
});

// POST /api/auth/demo — 1-Click Recruiter Login into seeded Demo Workspace
router.post('/demo', async (req, res) => {
    try {
        const demoUser = await User.findOne({ email: 'admin@teamsync.demo' }).populate(
            'workspaceId',
            'name'
        );

        if (!demoUser || !demoUser.workspaceId) {
            return res.status(404).json({
                message: 'Demo workspace not found. Run "npm run seed" first.',
            });
        }

        const token = generateToken({
            _id: demoUser._id,
            role: demoUser.role,
            workspaceId: demoUser.workspaceId._id,
        });

        return res.json({
            token,
            user: {
                id: demoUser._id,
                name: demoUser.name,
                email: demoUser.email,
                role: demoUser.role,
                workspaceId: demoUser.workspaceId._id,
                workspaceName: demoUser.workspaceId.name,
            },
        });
    } catch (error) {
        console.error('Demo login error:', error);
        return res.status(500).json({ message: 'Server error during demo login.' });
    }
});

module.exports = router;
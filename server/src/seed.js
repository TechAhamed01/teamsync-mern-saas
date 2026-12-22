require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Workspace = require('./models/Workspace');
const User = require('./models/User');
const Task = require('./models/Task');

const seedDatabase = async () => {
    try {
        await connectDB();

        console.log('Clearing existing demo workspace data...');
        const existingWorkspace = await Workspace.findOne({ slug: 'acme-engineering' });
        if (existingWorkspace) {
            await Task.deleteMany({ workspaceId: existingWorkspace._id });
            await User.deleteMany({ workspaceId: existingWorkspace._id });
            await Workspace.deleteOne({ _id: existingWorkspace._id });
        }

        // 1. Create Demo Workspace
        const workspace = await Workspace.create({
            name: 'Acme Engineering',
            slug: 'acme-engineering',
        });

        // 2. Create Demo Admin & Member Users
        const adminUser = await User.create({
            name: 'Alex Rivera (Admin)',
            email: 'admin@teamsync.demo',
            password: 'Password123!',
            role: 'admin',
            workspaceId: workspace._id,
        });

        const memberUser = await User.create({
            name: 'Sam Patel (Member)',
            email: 'member@teamsync.demo',
            password: 'Password123!',
            role: 'member',
            workspaceId: workspace._id,
        });

        // Link workspace creator
        workspace.createdBy = adminUser._id;
        await workspace.save();

        // 3. Create 12 Realistic Sample Tasks
        const sampleTasks = [
            // To Do (4)
            {
                title: 'Add rate limiting to auth endpoints',
                description: 'Protect /api/auth/login and /register from brute-force attempts.',
                status: 'todo',
                priority: 'high',
                assignee: adminUser._id,
                workspaceId: workspace._id,
            },
            {
                title: 'Design workspace invite email template',
                description: 'Create clean HTML email layout for future member invitations.',
                status: 'todo',
                priority: 'low',
                assignee: memberUser._id,
                workspaceId: workspace._id,
            },
            {
                title: 'Set up GitHub Actions CI lint check',
                description: 'Run ESLint on every pull request touching client/ or server/.',
                status: 'todo',
                priority: 'medium',
                assignee: adminUser._id,
                workspaceId: workspace._id,
            },
            {
                title: 'Add keyboard shortcuts for quick task creation',
                description: 'Allow pressing "N" on the dashboard to open the New Task modal.',
                status: 'todo',
                priority: 'low',
                assignee: memberUser._id,
                workspaceId: workspace._id,
            },
            // In Progress (4)
            {
                title: 'Implement JWT tenant-isolation middleware',
                description: 'Extract workspaceId exclusively from decoded JWT payload.',
                status: 'in_progress',
                priority: 'high',
                assignee: adminUser._id,
                workspaceId: workspace._id,
            },
            {
                title: 'Wire Socket.IO rooms per workspace',
                description: 'Ensure task:created and task:updated only broadcast to same tenant.',
                status: 'in_progress',
                priority: 'high',
                assignee: adminUser._id,
                workspaceId: workspace._id,
            },
            {
                title: 'Build Kanban Analytics Strip KPI cards',
                description: 'Display live counts from MongoDB $match + $group aggregation.',
                status: 'in_progress',
                priority: 'medium',
                assignee: memberUser._id,
                workspaceId: workspace._id,
            },
            {
                title: 'Add Axios JWT Authorization interceptor',
                description: 'Automatically attach Bearer token and handle 401 redirects.',
                status: 'in_progress',
                priority: 'medium',
                assignee: memberUser._id,
                workspaceId: workspace._id,
            },
            // Done (4)
            {
                title: 'Containerize MongoDB 8.0 with Docker Compose',
                description: 'Configured named volume persistence and mongosh healthcheck.',
                status: 'done',
                priority: 'high',
                assignee: adminUser._id,
                workspaceId: workspace._id,
            },
            {
                title: 'Define Mongoose schemas and compound index',
                description: 'Created Workspace, User, and Task models with { workspaceId, status, updatedAt }.',
                status: 'done',
                priority: 'high',
                assignee: adminUser._id,
                workspaceId: workspace._id,
            },
            {
                title: 'Configure monorepo folder structure and .gitignore',
                description: 'Separated server/ and client/ cleanly before initial Git commit.',
                status: 'done',
                priority: 'medium',
                assignee: memberUser._id,
                workspaceId: workspace._id,
            },
            {
                title: 'Write idempotent database seed script',
                description: 'Populates Acme Engineering demo workspace with 12 sample tasks.',
                status: 'done',
                priority: 'low',
                assignee: memberUser._id,
                workspaceId: workspace._id,
            },
        ];

        await Task.insertMany(sampleTasks);

        console.log('Seed completed successfully:');
        console.log(`- Workspace: ${workspace.name} (${workspace._id})`);
        console.log(`- Admin Login: admin@teamsync.demo / Password123!`);
        console.log(`- Member Login: member@teamsync.demo / Password123!`);
        console.log(`- Tasks Inserted: ${sampleTasks.length}`);

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('Seed failed:', error);
        process.exit(1);
    }
};

seedDatabase();
const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Task title is required'],
            trim: true,
            maxlength: 120,
        },
        description: {
            type: String,
            trim: true,
            default: '',
            maxlength: 1000,
        },
        status: {
            type: String,
            enum: ['todo', 'in_progress', 'done'],
            default: 'todo',
        },
        priority: {
            type: String,
            enum: ['low', 'medium', 'high'],
            default: 'medium',
        },
        assignee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        workspaceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Workspace',
            required: true,
            index: true,
        },
    },
    { timestamps: true }
);

// Compound index for fast tenant-scoped Kanban board queries & sorting
taskSchema.index({ workspaceId: 1, status: 1, updatedAt: -1 });

module.exports = mongoose.model('Task', taskSchema);
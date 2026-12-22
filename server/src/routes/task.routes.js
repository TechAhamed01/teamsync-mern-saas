const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');
const { verifyToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/tenant');

const router = express.Router();

// All task routes require authentication
router.use(verifyToken);

// GET /api/tasks — Scoped strictly to req.user.workspaceId
router.get('/', async (req, res) => {
    try {
        const { status, priority } = req.query;
        const filter = { workspaceId: req.user.workspaceId };

        if (status) filter.status = status;
        if (priority) filter.priority = priority;

        const tasks = await Task.find(filter)
            .populate('assignee', 'name email role')
            .sort({ updatedAt: -1 });

        return res.json(tasks);
    } catch (error) {
        console.error('Get tasks error:', error);
        return res.status(500).json({ message: 'Failed to fetch tasks.' });
    }
});

// POST /api/tasks — Creates task in req.user.workspaceId and broadcasts to room
router.post('/', async (req, res) => {
    try {
        const { title, description, status, priority, assignee } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ message: 'Task title is required.' });
        }

        const task = await Task.create({
            title: title.trim(),
            description: description || '',
            status: status || 'todo',
            priority: priority || 'medium',
            assignee: assignee || req.user.userId,
            workspaceId: req.user.workspaceId,
        });

        const populatedTask = await task.populate('assignee', 'name email role');

        const io = req.app.get('io');
        if (io) {
            io.to(req.user.workspaceId).emit('task:created', populatedTask);
        }

        return res.status(201).json(populatedTask);
    } catch (error) {
        console.error('Create task error:', error);
        return res.status(500).json({ message: 'Failed to create task.' });
    }
});

// PATCH /api/tasks/:id — Updates task strictly within req.user.workspaceId and broadcasts
router.patch('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid task ID.' });
        }

        const allowedUpdates = ['title', 'description', 'status', 'priority', 'assignee'];
        const updates = {};
        for (const key of allowedUpdates) {
            if (req.body[key] !== undefined) {
                updates[key] = req.body[key];
            }
        }

        const task = await Task.findOneAndUpdate(
            { _id: id, workspaceId: req.user.workspaceId },
            { $set: updates },
            { new: true, runValidators: true }
        ).populate('assignee', 'name email role');

        if (!task) {
            return res.status(404).json({ message: 'Task not found in your workspace.' });
        }

        const io = req.app.get('io');
        if (io) {
            io.to(req.user.workspaceId).emit('task:updated', task);
        }

        return res.json(task);
    } catch (error) {
        console.error('Update task error:', error);
        return res.status(500).json({ message: 'Failed to update task.' });
    }
});

// DELETE /api/tasks/:id — Admin only, strictly within req.user.workspaceId and broadcasts
router.delete('/:id', requireRole('admin'), async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid task ID.' });
        }

        const deletedTask = await Task.findOneAndDelete({
            _id: id,
            workspaceId: req.user.workspaceId,
        });

        if (!deletedTask) {
            return res.status(404).json({ message: 'Task not found in your workspace.' });
        }

        const io = req.app.get('io');
        if (io) {
            io.to(req.user.workspaceId).emit('task:deleted', { id: deletedTask._id });
        }

        return res.json({ message: 'Task deleted.', id: deletedTask._id });
    } catch (error) {
        console.error('Delete task error:', error);
        return res.status(500).json({ message: 'Failed to delete task.' });
    }
});

module.exports = router;
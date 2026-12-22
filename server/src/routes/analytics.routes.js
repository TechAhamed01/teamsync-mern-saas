const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/tasks/analytics — MongoDB $match + $group aggregation scoped to workspaceId
router.get('/analytics', verifyToken, async (req, res) => {
    try {
        const workspaceObjectId = new mongoose.Types.ObjectId(req.user.workspaceId);

        const [statusCounts, priorityCounts] = await Promise.all([
            Task.aggregate([
                { $match: { workspaceId: workspaceObjectId } },
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ]),
            Task.aggregate([
                { $match: { workspaceId: workspaceObjectId } },
                { $group: { _id: '$priority', count: { $sum: 1 } } },
            ]),
        ]);

        const byStatus = { todo: 0, in_progress: 0, done: 0 };
        let total = 0;

        for (const item of statusCounts) {
            if (byStatus[item._id] !== undefined) {
                byStatus[item._id] = item.count;
            }
            total += item.count;
        }

        const byPriority = { low: 0, medium: 0, high: 0 };
        for (const item of priorityCounts) {
            if (byPriority[item._id] !== undefined) {
                byPriority[item._id] = item.count;
            }
        }

        return res.json({
            total,
            byStatus,
            byPriority,
        });
    } catch (error) {
        console.error('Analytics error:', error);
        return res.status(500).json({ message: 'Failed to compute task analytics.' });
    }
});

module.exports = router;
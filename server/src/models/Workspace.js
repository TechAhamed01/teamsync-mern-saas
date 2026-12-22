const mongoose = require('mongoose');

const workspaceSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Workspace name is required'],
            trim: true,
        },
        slug: {
            type: String,
            required: [true, 'Workspace slug is required'],
            unique: true,
            lowercase: true,
            trim: true,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Workspace', workspaceSchema);
const mongoose = require('mongoose');

const HabitSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    frequency: { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'daily' },
    streak: { type: Number, default: 0 },
    lastCompleted: { type: Date },
    completionHistory: [{ type: Date }], 
    notificationTime: { type: String }, 
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    category: { type: String, enum: ['Health', 'Learning', 'Fitness', 'Productivity', 'Other'], default: 'Other' },
    tags: [{ type: String }]

}, { timestamps: true });

module.exports = mongoose.model('Habit', HabitSchema);

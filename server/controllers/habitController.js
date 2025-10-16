import Habit from "../models/Habit.js";
import User from "../models/User.js";
import cron from "node-cron";
import axios from "axios";


export const createHabit = async (req, res) => {
  try {
    const { title, category, frequency, reminderTime, customMessage } = req.body;

    const habit = new Habit({
      userId: req.user.id,
      title,
      category,
      frequency,
      reminderTime,
      customMessage,
    });

    await habit.save();
    res.status(201).json({ success: true, habit });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to create habit", error: error.message });
  }
};


export const getHabits = async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, habits });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch habits", error: error.message });
  }
};

export const getHabitDetail = async (req, res) => {
  try {
    const habit = await Habit.findById(req.params.id);
    if (!habit) return res.status(404).json({ message: "Habit not found" });

    const progress = {
      streak: habit.streak,
      lastCompleted: habit.lastCompleted,
      completionHistory: habit.completionHistory.slice(-7),
    };

    let dailyMessage = "";
    try {
      const response = await axios.post(
        "https://api.gemini.com/v1/generate",
        { prompt: `Give a daily insight and motivational quote for habit "${habit.title}".`, max_tokens: 100 },
        { headers: { Authorization: `Bearer ${process.env.GEMINI_API_KEY}` } }
      );
      dailyMessage = response.data.text || "";
    } catch (err) {
      console.error("Gemini API error:", err.message);
    }

    res.json({ habit, progress, dailyMessage });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const getHabitsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const habits = await Habit.find({ userId: req.user.id, category }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, habits });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching habits by category", error: error.message });
  }
};


export const getPaginatedHabits = async (req, res) => {
  try {
    const { page = 1, limit = 5 } = req.query;
    const skip = (page - 1) * limit;

    const total = await Habit.countDocuments({ userId: req.user.id });
    const habits = await Habit.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      habits,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Pagination error", error: error.message });
  }
};


export const updateHabit = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedHabit = await Habit.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      req.body,
      { new: true }
    );

    if (!updatedHabit) {
      return res.status(404).json({ success: false, message: "Habit not found" });
    }

    res.status(200).json({ success: true, habit: updatedHabit });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update habit", error: error.message });
  }
};


export const deleteHabit = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Habit.findOneAndDelete({ _id: id, userId: req.user.id });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Habit not found" });
    }
    res.status(200).json({ success: true, message: "Habit deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error deleting habit", error: error.message });
  }
};


export const markHabitCompleted = async (req, res) => {
  try {
    const { id } = req.params;
    const habit = await Habit.findOne({ _id: id, userId: req.user.id });
    if (!habit) {
      return res.status(404).json({ success: false, message: "Habit not found" });
    }

    habit.streak = (habit.streak || 0) + 1;
    habit.lastCompleted = new Date();
    await habit.save();

    res.status(200).json({ success: true, message: "Habit marked as completed", habit });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error marking habit complete", error: error.message });
  }
};

export const completeHabit = async (req, res) => {
  try {
    const habit = await Habit.findById(req.params.id);
    if (!habit) return res.status(404).json({ message: "Habit not found" });

    const today = new Date();
    const last = habit.lastCompleted ? new Date(habit.lastCompleted) : null;

    if (habit.frequency === "daily") {
      if (last && last.toDateString() === today.toDateString())
        return res.status(400).json({ message: "Already completed today" });
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);
      habit.streak = last && last.toDateString() === yesterday.toDateString() ? habit.streak + 1 : 1;
    } else if (habit.frequency === "weekly") {
      const oneJan = new Date(today.getFullYear(), 0, 1);
      const weekToday = Math.ceil((((today - oneJan) / 86400000) + oneJan.getDay() + 1) / 7);
      const lastWeek = last ? Math.ceil((((last - oneJan) / 86400000) + oneJan.getDay() + 1) / 7) : 0;
      if (lastWeek === weekToday) return res.status(400).json({ message: "Already completed this week" });
      habit.streak = lastWeek === weekToday - 1 ? habit.streak + 1 : 1;
    } else if (habit.frequency === "monthly") {
      if (last && last.getMonth() === today.getMonth() && last.getFullYear() === today.getFullYear())
        return res.status(400).json({ message: "Already completed this month" });
      habit.streak = last && last.getMonth() === today.getMonth() - 1 && last.getFullYear() === today.getFullYear() ? habit.streak + 1 : 1;
    }

    habit.lastCompleted = today;
    habit.completionHistory.push(today);
    await habit.save();

    res.json({ message: "Habit marked as completed", streak: habit.streak, lastCompleted: habit.lastCompleted });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const scheduleHabitReminders = async (habit) => {
  if (!habit.reminderTime) return;

  const [hour, minute] = habit.reminderTime.split(":").map(Number);

  cron.schedule(`${minute} ${hour}`, async () => {
    console.log(`Reminder: It's time for your habit "${habit.title}"!`);

    try {
      const prompt = `Give a one-line daily motivation for the habit "${habit.title}" and a short quote for encouragement.`;
      const response = await axios.post(
        "https://api.gemini.com/v1/generate",
        { prompt, max_tokens: 100 },
        { headers: { Authorization: `Bearer ${process.env.GEMINI_API_KEY}` } }
      );

      console.log("Motivation & Quote:", response.data.text || "No response from Gemini.");
    } catch (error) {
      console.error("Gemini API error:", error.message);
    }
  }, { timezone: "Asia/Kolkata" });
};


export const initializeReminders = async () => {
  try {
    const habits = await Habit.find({ reminderTime: { $exists: true, $ne: null } });
    habits.forEach(scheduleHabitReminders);
  } catch (error) {
    console.error("Error initializing reminders:", error.message);
  }
};

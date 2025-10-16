const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
    getHabits,
    getHabitDetail,
    createHabit,
    updateHabit,
    deleteHabit,
    completeHabit
} = require('../controllers/habitController');

router.get('/', authMiddleware, getHabits);
router.get('/:id', authMiddleware, getHabitDetail);
router.post('/', authMiddleware, createHabit);
router.put('/:id', authMiddleware, updateHabit);
router.delete('/:id', authMiddleware, deleteHabit);
router.post('/:id/complete', authMiddleware, completeHabit);


export default router;

module.exports = router;

import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import ProgressBar from "../components/ProgressBar.jsx";

export default function HabitDetail() {
  const { id } = useParams();
  const [habit, setHabit] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchHabit = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await axios.get(`http://localhost:5000/api/habits/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setHabit(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const markCompleted = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(`http://localhost:5000/api/habits/${id}/complete`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchHabit();
    } catch (err) {
      alert(err.response?.data?.message || "Error marking habit completed");
    }
  };

  useEffect(() => { fetchHabit(); }, []);

  if (loading || !habit) return <div className="container">Loading...</div>;

  const { habit: h, progress, dailyMessage } = habit;

  return (
    <div className="container">
      <h1>{h.title}</h1>
      <p>{h.description}</p>
      <p>Frequency: {h.frequency}</p>

      <div className="progress-box">
        <h3>Progress</h3>
        <p>Streak: {progress.streak}</p>
        <p>Completion Last 7 periods: {progress.completionHistory.length}</p>
        <ProgressBar completionPercent={habit.completionPercent || 0} />
      </div>

      <div className="daily-box">
        <h3>Today's Insight & Motivation</h3>
        <p>{dailyMessage}</p>
      </div>

      <button onClick={markCompleted}>Mark as Completed</button>
    </div>
  );
}

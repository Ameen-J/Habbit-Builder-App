import { useEffect, useState } from "react";
import axios from "axios";
import HabitCard from "../components/HabitCard.jsx";

export default function Home() {
  const [habits, setHabits] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    frequency: "daily",
    notificationTime: ""
  });

  const fetchHabits = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/habits", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setHabits(res.data.habits);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchHabits(); }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      await axios.post("http://localhost:5000/api/habits", formData, { headers: { Authorization: `Bearer ${token}` } });
      setFormData({ title: "", description: "", frequency: "daily", notificationTime: "" });
      setShowForm(false);
      fetchHabits();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error creating habit");
    }
  };

  return (
    <div className="container">
      <button onClick={() => setShowForm(!showForm)} style={{marginBottom: "16px"}}>
        {showForm ? "Cancel" : "Add Habit"}
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} style={{ marginBottom: "24px", backgroundColor: "#fff", padding: "20px", borderRadius: "10px", border: "1px solid #ddd", boxShadow: "0px 2px 6px rgba(0,0,0,0.1)" }}>
          <div>
            <label>Title:</label>
            <input type="text" name="title" value={formData.title} onChange={handleChange} placeholder="Enter habit title" required />
          </div>
          <div>
            <label>Description:</label>
            <input type="text" name="description" value={formData.description} onChange={handleChange} placeholder="Enter habit description" required />
          </div>
          <div>
            <label>Frequency:</label>
            <select name="frequency" value={formData.frequency} onChange={handleChange}>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          <div>
            <label>Notification Time (HH:MM):</label>
            <input type="time" name="notificationTime" value={formData.notificationTime} onChange={handleChange} />
          </div>
          <button type="submit">Create Habit</button>
        </form>
      )}

      <div className="grid grid-3">
        {habits.map(habit => <HabitCard key={habit._id} habit={habit} />)}
      </div>
    </div>
  );
}

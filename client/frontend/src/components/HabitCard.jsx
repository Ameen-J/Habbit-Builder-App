import { useNavigate } from "react-router-dom";

export default function HabitCard({ habit }) {
  const navigate = useNavigate();

  return (
    <div className="card" onClick={() => navigate(`/habit/${habit._id}`)}>
      <h2>{habit.title}</h2>
      <p>{habit.description}</p>
      <p>Frequency: {habit.frequency}</p>
    </div>
  );
}

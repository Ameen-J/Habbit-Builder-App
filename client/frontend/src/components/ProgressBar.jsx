export default function ProgressBar({ completionPercent }) {
  return (
    <div style={{ backgroundColor: "#ddd", borderRadius: "8px", width: "100%", height: "20px", marginTop: "8px" }}>
      <div
        style={{
          width: `${completionPercent}%`,
          height: "100%",
          backgroundColor: "#4a90e2",
          borderRadius: "8px",
          transition: "width 0.3s"
        }}
      />
    </div>
  );
}

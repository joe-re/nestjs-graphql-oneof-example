const containerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "400px",
  padding: "2rem",
};

const spinnerContainerStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  marginBottom: "1rem",
};

const spinnerStyle: React.CSSProperties = {
  width: "40px",
  height: "40px",
  border: "3px solid #f3f3f3",
  borderTop: "3px solid #0070f3",
  borderRadius: "50%",
  animation: "spin 1s linear infinite",
};

const textStyle: React.CSSProperties = {
  fontSize: "1rem",
  color: "#666",
};

export default function Loading() {
  return (
    <div style={containerStyle}>
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
      <div style={spinnerContainerStyle}>
        <div style={spinnerStyle} aria-hidden="true" />
      </div>
      <p style={textStyle} role="status" aria-live="polite">
        Loading...
      </p>
    </div>
  );
}

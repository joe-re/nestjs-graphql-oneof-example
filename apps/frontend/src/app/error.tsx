"use client";

import { useEffect } from "react";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const containerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "400px",
  padding: "2rem",
  textAlign: "center",
};

const headingStyle: React.CSSProperties = {
  fontSize: "1.5rem",
  fontWeight: "bold",
  color: "#d32f2f",
  marginBottom: "1rem",
};

const messageStyle: React.CSSProperties = {
  fontSize: "1rem",
  color: "#666",
  marginBottom: "1.5rem",
  maxWidth: "500px",
};

const buttonStyle: React.CSSProperties = {
  padding: "0.75rem 1.5rem",
  backgroundColor: "#0070f3",
  color: "white",
  border: "none",
  borderRadius: "4px",
  fontSize: "1rem",
  cursor: "pointer",
};

const digestStyle: React.CSSProperties = {
  fontSize: "0.75rem",
  color: "#999",
  marginTop: "1rem",
};

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error("Application error:", error);
  }, [error]);

  return (
    <div style={containerStyle}>
      <h2 style={headingStyle}>Something went wrong</h2>
      <p style={messageStyle}>
        An unexpected error occurred. Please try again or contact support if the
        problem persists.
      </p>
      <button
        onClick={reset}
        style={buttonStyle}
        onMouseOver={(e) => {
          e.currentTarget.style.backgroundColor = "#0051a8";
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.backgroundColor = "#0070f3";
        }}
      >
        Try again
      </button>
      {error.digest && (
        <p style={digestStyle}>Error ID: {error.digest}</p>
      )}
    </div>
  );
}

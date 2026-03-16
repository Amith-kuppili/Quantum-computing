import { supabase } from "../lib/supabase";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  async function handleSignup() {
    setError("");
    setSuccess("");
    try {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setError(error.message);
      } else {
        setSuccess("Signup successful! Check your email to verify.");
        setTimeout(() => navigate("/login"), 2000);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.formBox}>
        <h1 style={styles.title}>Quantum Circuit Simulator</h1>
        <h2 style={styles.subtitle}>Create Account</h2>
        
        {error && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}
        
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          style={styles.input}
        />
        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={styles.input}
        />
        <button onClick={handleSignup} style={styles.button}>
          Signup
        </button>
        
        <p style={styles.link}>
          Already have an account? <a href="/login" style={styles.linkText}>Login</a>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0b1220 0%, #0f172a 100%)",
  },
  formBox: {
    background: "#0f172a",
    border: "1px solid #1f2937",
    borderRadius: "12px",
    padding: "40px",
    width: "100%",
    maxWidth: "400px",
    boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
  },
  title: {
    fontSize: "24px",
    fontWeight: "bold",
    marginBottom: "8px",
    color: "#2563eb",
  },
  subtitle: {
    fontSize: "18px",
    marginBottom: "24px",
    color: "#e5e7eb",
  },
  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "16px",
    background: "#1f2937",
    border: "1px solid #374151",
    borderRadius: "6px",
    color: "#e5e7eb",
    fontSize: "14px",
  },
  button: {
    width: "100%",
    padding: "12px",
    background: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "6px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
    marginBottom: "16px",
  },
  error: {
    background: "#dc2626",
    color: "white",
    padding: "12px",
    borderRadius: "6px",
    marginBottom: "16px",
    fontSize: "14px",
  },
  success: {
    background: "#16a34a",
    color: "white",
    padding: "12px",
    borderRadius: "6px",
    marginBottom: "16px",
    fontSize: "14px",
  },
  link: {
    textAlign: "center",
    fontSize: "14px",
    color: "#9ca3af",
  },
  linkText: {
    color: "#2563eb",
    cursor: "pointer",
  },
};

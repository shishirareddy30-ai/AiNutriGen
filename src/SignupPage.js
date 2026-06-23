import React, { useState } from "react";
import "./Signup.css";

function SignupPage({ goBack, goToLogin, goToHealth, setUsername }) {

  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [confirmPassword,setConfirmPassword] = useState("");

  const [showPassword,setShowPassword] = useState(false);
  const [showConfirmPassword,setShowConfirmPassword] = useState(false);

  const [error,setError] = useState("");

  const handleSignup = async () => {

    if(!name || !email || !password || !confirmPassword){
      setError("Please fill all the details");
      return;
    }

    if(password !== confirmPassword){
      setError("Passwords do not match");
      return;
    }

    setError("");

    try {
      const res = await fetch("http://127.0.0.1:5000/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username: name,
          email: email,
          password: password
        })
      });

      const data = await res.json();

      alert(data.message);

      setUsername(name);

      // ✅ MOVE ONLY AFTER SAVING
      goToHealth();

    } catch (err) {
      setError("Server error");
    }
  };

  return (
    <div className="signup-container">

      <button className="back-btn" onClick={goBack}>←</button>

      <div className="signup-box">

        <h2 className="signup-title">Create Account</h2>

        <input
          type="text"
          placeholder="Full Name"
          className="signup-input"
          value={name}
          onChange={(e)=>setName(e.target.value)}
        />

        <input
          type="email"
          placeholder="Email"
          className="signup-input"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
        />

        <div className="password-container">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            className="signup-input"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
          />
          <span className="eye-icon" onClick={()=>setShowPassword(!showPassword)}>
            {showPassword ? "👁️" : "🙈"}
          </span>
        </div>

        <div className="password-container">
          <input
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm Password"
            className="signup-input"
            value={confirmPassword}
            onChange={(e)=>setConfirmPassword(e.target.value)}
          />
          <span className="eye-icon" onClick={()=>setShowConfirmPassword(!showConfirmPassword)}>
            {showConfirmPassword ? "👁️" : "🙈"}
          </span>
        </div>

        <button className="signup-button" onClick={handleSignup}>
          Create Account
        </button>

        {error && <p className="error-text">{error}</p>}

        <p className="login-link">
          Already have an account?
          <span onClick={goToLogin}> Login</span>
        </p>

      </div>

    </div>
  );
}

export default SignupPage;
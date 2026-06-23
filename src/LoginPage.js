import React, { useState } from "react";
import "./Login.css";

function LoginPage({ goBack, goToHome, setUsername }) {

  const [username,setUser] = useState("");
  const [password,setPassword] = useState("");
  const [showPassword,setShowPassword] = useState(false);
  const [error,setError] = useState("");

  const handleLogin = async () => {

    if(!username || !password){
      setError("Please fill all the details");
      return;
    }

    setError("");

    try {
      const res = await fetch("http://127.0.0.1:5000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username: username,
          password: password
        })
      });

      const data = await res.json();

      if(res.ok){
        alert(data.message);
        setUsername(username);

        // ✅ ONLY GO AFTER SUCCESS
        goToHome();
      } else {
        setError(data.message);
      }

    } catch (err) {
      setError("Server error");
    }
  };

  return (
    <div className="login-container">

      <button className="back-btn" onClick={goBack}>←</button>

      <div className="login-box">

        <h2 className="login-title">NutriGen Login</h2>

        <input
          type="text"
          placeholder="Enter Username"
          className="login-input"
          value={username}
          onChange={(e)=>setUser(e.target.value)}
        />

        <div className="password-container">

          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter Password"
            className="login-input"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
          />

          <span className="eye-icon" onClick={()=>setShowPassword(!showPassword)}>
            {showPassword ? "👁️" : "🙈"}
          </span>

        </div>

        <button className="login-button" onClick={handleLogin}>
          Login
        </button>

        {error && <p className="error-text">{error}</p>}

      </div>

    </div>
  );
}

export default LoginPage;
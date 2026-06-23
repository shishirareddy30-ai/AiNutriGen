import React from "react";
import "./AuthChoice.css";

function AuthChoice({ goToLogin, goToSignup }) {

  return (
    <div className="auth-container">

      <h2>Welcome to NutriGen</h2>

      <button className="auth-btn" onClick={goToLogin}>
        Login
      </button>

      <button className="auth-btn" onClick={goToSignup}>
        Sign Up
      </button>

    </div>
  );
}

export default AuthChoice;
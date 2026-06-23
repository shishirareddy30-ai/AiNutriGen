import React from "react";
import "./Welcome.css";
import backgroundVideo from "./videos/backgrnd.mp4";
import logo from "./images/nutrigen-logo.png";

function NutriGenWelcome({ goToAuth }) {
  return (
    <div className="welcome-container">
      <video autoPlay loop muted className="background-video">
        <source src={backgroundVideo} type="video/mp4" />
      </video>

      <div className="overlay"></div>

      <div className="content">
        <img
          src={logo}
          alt="NutriGen Logo"
          className="hero-logo"
        />

        <button className="start-button" onClick={goToAuth}>
          Get Started
        </button>
      </div>
    </div>
  );
}

export default NutriGenWelcome;
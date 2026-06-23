import React, { useState, useEffect } from "react";
import "./HealthForm.css";

function HealthForm({
  goBack,
  goToHome,
  setHealthData,
  username,
  setMealPlan
}) {

  // 🔥 USER STATES
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [activity, setActivity] = useState("");
  const [diet, setDiet] = useState("");
  const [calorieGoal, setCalorieGoal] = useState("");

  // 🔥 ERROR STATE
  const [error, setError] = useState("");

  // 🔥 LOADING STATE
  const [loading, setLoading] = useState(false);

  // 🔥 LOAD EXISTING USER DATA
  useEffect(() => {

    const fetchData = async () => {

      try {

        console.log("Fetching for:", username);

        const res = await fetch(
          `http://127.0.0.1:5000/api/user_health/${username}`
        );
        console.log("Status:", res.status);
        const data = await res.json();
        console.log("Response:", data);

        if (data && data.username) {

          setAge(data.age || "");
          setGender(data.gender || "");
          setHeight(data.height || "");
          setWeight(data.weight || "");
          setActivity(data.activity || "");
          setDiet(data.diet || "");
          setCalorieGoal(data.calorieGoal || "");
        }

      } catch (err) {

        console.log("Error fetching data");
      }
    };

    if (username) {
      fetchData();
    }

  }, [username]);



  // 🔥 AI MEAL GENERATION
 const generateMeal = async () => {
  try {
    console.log("1 - Starting");

    setLoading(true);

    const response = await fetch(
      "http://127.0.0.1:5000/api/generate-meal",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          age,
          weight,
          goal: calorieGoal,
          dietType: diet
        })
      }
    );

    console.log("2 - Response received");

    const text = await response.text();

    console.log("3 - Raw response:", text);

    const data = JSON.parse(text);

    console.log("4 - Parsed JSON");

    setMealPlan(data.meal);

    console.log("5 - Meal saved");

    setLoading(false);

    return true;

  } catch (error) {

    console.log("GENERATE ERROR:", error);

    setLoading(false);

    return false;
  }
};

  // 🔥 SUBMIT FUNCTION
  const handleSubmit = async () => {

    console.log("Sending username:", username);

    // 🔥 VALIDATIONS
    if (!username) {

      setError("Username missing!");
      return;
    }
    console.log({
      age,
      gender,
      height,
      weight,
      activity,
      diet,
      calorieGoal
    });

    if (
      !age ||
      !gender ||
      !height ||
      !weight ||
      !activity ||
      !diet ||
      !calorieGoal
    ) {

      setError("Please fill all details");
      return;
    }

    try {

      // 🔥 SAVE USER HEALTH DATA
      const res = await fetch(
        "http://127.0.0.1:5000/api/form",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            username,
            age,
            gender,
            height,
            weight,
            activity,
            diet,
            calorieGoal
          })
        }
      );

      const data = await res.json();

      if (res.ok) {

  setHealthData({
    age,
    gender,
    height,
    weight,
    activity,
    diet,
    calorieGoal
  });

  alert("Health data saved successfully!");

  goToHome();

      } else {

        setError(data.error || "Error saving data");
      }

    } catch (err) {

      setError("Server error");
    }
  };



  return (

    <div className="health-container">

      {/* 🔥 BACK BUTTON */}
      <button
        className="back-btn"
        onClick={goBack}
      >
        ←
      </button>



      <div className="health-box">

        <h2 className="health-title">

          User Health Details

        </h2>



        {/* AGE */}
        <input
          className="health-input"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          placeholder="Age"
        />



        {/* GENDER */}
        <select
          className="health-input"
          value={gender}
          onChange={(e) => setGender(e.target.value)}
        >
          <option value="">Select Gender</option>

          <option>Male</option>

          <option>Female</option>
        </select>



        {/* HEIGHT */}
        <input
          className="health-input"
          value={height}
          onChange={(e) => setHeight(e.target.value)}
          placeholder="Height (cm)"
        />



        {/* WEIGHT */}
        <input
          className="health-input"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          placeholder="Weight (kg)"
        />



        {/* ACTIVITY */}
        <select
          className="health-input"
          value={activity}
          onChange={(e) => setActivity(e.target.value)}
        >
          <option value="">Activity Level</option>

          <option>Sedentary</option>

          <option>Moderate</option>

          <option>Active</option>
        </select>



        {/* DIET */}
        <select
          className="health-input"
          value={diet}
          onChange={(e) => setDiet(e.target.value)}
        >
          <option value="">Diet Preference</option>

          <option>Vegetarian</option>

          <option>Non-Vegetarian</option>
        </select>



        {/* CALORIE GOAL */}
        <input
          className="health-input"
          value={calorieGoal}
          onChange={(e) => setCalorieGoal(e.target.value)}
          placeholder="Daily Calories"
        />



        {/* 🔥 SAVE BUTTON */}
        <button
          className="submit-btn"
          onClick={handleSubmit}
        >

          {loading
            ? "SAVING DETAILS"
            : "Save"}

        </button>



        {/* ERROR */}
        {error && (

          <p className="error-text">

            {error}

          </p>
        )}

      </div>

    </div>
  );
}

export default HealthForm;
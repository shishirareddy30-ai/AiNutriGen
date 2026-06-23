import React, { useState, useEffect } from "react";

import "./HomePage.css";

import bgVideo from "./videos/vid1.mp4";

import {

  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,

  LineChart,
 Line,

  XAxis,
  YAxis,

  CartesianGrid,

  BarChart,
  Bar

} from "recharts";

function HomePage({

  username,
  goBack,
  goToEdit

}) {

  const [showMenu, setShowMenu] = useState(false);

  // 🔥 LOADING
  const [loading, setLoading] = useState(false);

  // 🔥 FORM
  const [mealType, setMealType] = useState("");

  const [calories, setCalories] = useState("");

  const [allergy, setAllergy] = useState("");

  const [spec, setSpec] = useState("");

  const [ingredients, setIngredients] = useState("");

  // 🔥 RESULT
  const [result, setResult] = useState("");

  // 🔥 NUTRITION
  const [protein, setProtein] = useState(0);

  const [carbs, setCarbs] = useState(0);

  const [fats, setFats] = useState(0);

  // 🔥 HEALTH DATA
  const [healthData, setHealthData] = useState(null);

  // 🔥 TRACKER
  const [tracker, setTracker] = useState(null);

  // 🔥 WATER
  const [water, setWater] = useState(0);

  // 🔥 ANALYTICS
  const [weeklyData, setWeeklyData] = useState([]);

  const [weeklyWater, setWeeklyWater] = useState([]);

  const [reportType, setReportType] = useState(null);
   
  const [healthTip, setHealthTip] = useState("");

  const [showHistory, setShowHistory] = useState(false);

  const [mealHistory, setMealHistory] = useState([]);
  const toggleMenu = () => {

    setShowMenu(!showMenu);
  };



  // 🔥 FETCH USER DATA
  useEffect(() => {

    const fetchData = async () => {

      try {

        // USER HEALTH
        const res = await fetch(
          `http://127.0.0.1:5000/api/user_health/${username}`
        );

        const data = await res.json();

        setHealthData(data);



        // DAILY TRACKER
        const trackerRes = await fetch(
          `http://127.0.0.1:5000/api/daily-tracker/${username}`
        );

        const trackerData = await trackerRes.json();

        setTracker(trackerData);



        // WATER
        const waterRes = await fetch(
          `http://127.0.0.1:5000/api/get-water/${username}`
        );

        const waterData = await waterRes.json();

        setWater(waterData.glasses);



        // ANALYTICS
        const analyticsRes = await fetch(
          `http://127.0.0.1:5000/api/weekly-analytics/${username}`
        );

        const analyticsData = await analyticsRes.json();

        setWeeklyData(analyticsData.analytics || []);

        setWeeklyWater(analyticsData.water || []);

      } catch (err) {

        console.log("Error fetching data");
      }
    };

    if (username) {

      fetchData();
    }

  }, [username]);



  // 🔥 GENERATE AI MEAL
  const handleGenerate = async () => {

    try {

      setLoading(true);

      setResult("");

      const response = await fetch(
        "http://127.0.0.1:5000/api/generate-meal",
        {

          method: "POST",

          headers: {

            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            username,
            age: healthData?.age,

            weight: healthData?.weight,

            goal: healthData?.calorieGoal,

            dietType: healthData?.diet,

            mealType,

            mealCalories: calories,

            allergy,

            ingredients,

            specifications: spec
          })
        }
      );

      const data = await response.json();

      console.log("AI RESPONSE:", data);



      // 🔥 CORRECT RESPONSE
      if (data.meal) {

        setResult(data.meal);

        // OPTIONAL VALUES
        setProtein(35);

        setCarbs(50);

        setFats(20);

      } else {

        setResult("No meals generated");
      }



      // 🔥 SAVE MEAL
      await fetch(
        "http://127.0.0.1:5000/api/save-meal",
        {

          method: "POST",

          headers: {

            "Content-Type": "application/json"
          },

          body: JSON.stringify({

            username,

            mealType,

            calories
          })
        }
      );



      // 🔥 REFRESH TRACKER
      const trackerRes = await fetch(
        `http://127.0.0.1:5000/api/daily-tracker/${username}`
      );

      const trackerData = await trackerRes.json();

      setTracker(trackerData);

      setLoading(false);

    } catch (error) {

      console.log(error);

      setResult("Meal generation failed");

      setLoading(false);
    }
  };

  // 🔥 ADD WATER
  const addWater = async () => {

    try {

      const newWater = water + 1;

      setWater(newWater);

      await fetch(
        "http://127.0.0.1:5000/api/save-water",
        {

          method: "POST",

          headers: {

            "Content-Type": "application/json"
          },

          body: JSON.stringify({

            username,

            glasses: newWater
          })
        }
      );

    } catch (error) {

      console.log(error);
    }
  };
useEffect(() => {

  fetch("http://127.0.0.1:5000/api/health_tip")
    .then(res => res.json())
    .then(data => setHealthTip(data.tip))
    .catch(err => console.log(err));

}, []);

const fetchMealHistory = async () => {

  try {

    const response = await fetch(
      `http://127.0.0.1:5000/api/meal-history/${username}`
    );

    const data = await response.json();

    console.log("MEAL HISTORY:", data);

    setMealHistory(data);

    setShowHistory(true);

  } catch (error) {

    console.log("Meal History Error:", error);

    alert("Unable to fetch meal history");
  }
};
  // 🔥 CALORIES
  const goal = healthData
    ? Number(healthData.calorieGoal)
    : 0;

  const consumed = tracker
    ? tracker.total_consumed
    : 0;

  const remaining = goal - consumed;



  // 🔥 BMI
  const heightInMeters =
    healthData?.height
      ? Number(healthData.height) / 100
      : 0;

  const bmi =
    heightInMeters > 0
      ? (
          Number(healthData?.weight) /
          (heightInMeters * heightInMeters)
        ).toFixed(1)
      : 0;



  // 🔥 BMI STATUS
  let bmiStatus = "";

  if (bmi < 18.5) {

    bmiStatus = "Underweight";
  }

  else if (bmi >= 18.5 && bmi < 25) {

    bmiStatus = "Healthy";
  }

  else if (bmi >= 25 && bmi < 30) {

    bmiStatus = "Overweight";
  }

  else {

    bmiStatus = "Obese";
  }



  // 🔥 HEALTH SCORE
  let healthScore = 5;

  if (bmi >= 18.5 && bmi < 25) {

    healthScore += 2;
  }

  if (water >= 8) {

    healthScore += 1.5;
  }

  if (remaining >= 0) {

    healthScore += 1.5;
  }

  healthScore = healthScore.toFixed(1);



  // 🔥 PIE CHART
  const chartData = [

    {
      name: "Protein",
      value: protein
    },

    {
      name: "Carbs",
      value: carbs
    },

    {
      name: "Fats",
      value: fats
    }
  ];



  return (

    <div className="dashboard">

      {/* 🎥 VIDEO */}
      <video autoPlay loop muted className="bg-video">

        <source
          src={bgVideo}
          type="video/mp4"
        />

      </video>



      {/* 🔥 MAIN */}
      <div className="content">

        {/* 🔥 TOPBAR */}
        <div className="topbar">

          <div className="logo-section">
          <h1 className="logo-title">NutriGen</h1>
          <p className="logo-tagline">
          Where AI Meets Nutrition
          </p>
          </div>

          <div className="profile-area">

            <div
              className="profile-icon"
              onClick={toggleMenu}
            >
              👤
            </div>

            {showMenu && (

              <div className="profile-menu">

                <p>
                  <b>{username}</b>
                </p>

                {healthData && (
                  <>
                    <p>Age: {healthData.age}</p>

                    <p>
                      Weight:
                      {" "}
                      {healthData.weight}
                      {" "}
                      kg
                    </p>

                    <p>
                      Goal:
                      {" "}
                      {healthData.calorieGoal}
                      {" "}
                      kcal
                    </p>
                  </>
                )}

                <button onClick={goToEdit}>
                  Edit Details
                </button>

                <button onClick={goBack}>
                  Logout
                </button>

              </div>
            )}

          </div>

        </div>

            <div className="dashboard-grid">

  {/* SUMMARY */}
  <div className="top-dashboard">
  <div className="summary-card">
    <h3>🔥 Today's Summary</h3>
    <p>Goal: {goal} kcal</p>
    <p>Consumed: {consumed} kcal</p>
    <p>Remaining: {remaining} kcal</p>
  </div>
  
  {/* BMI */}
  <div className="bmi-card">
    <h3>⚖️ BMI & Health Score</h3>
    <h2>BMI: {bmi}</h2>
    <p>Status: {bmiStatus}</p>
    <h2>⭐ Health Score: {healthScore}/10</h2>
  </div>

    <div className="bottom-grid">
        {/* 🔥 DAILY MEALS */}
        <div className="meal-checklist">

          <h3>🍽 Today's Meals</h3>

          <div className="check-item">

            <input
              type="checkbox"
              checked={tracker?.breakfast_done || false}
              readOnly
            />

            Breakfast

          </div>

          <div className="check-item">

            <input
              type="checkbox"
              checked={tracker?.lunch_done || false}
              readOnly
            />

            Lunch

          </div>

          <div className="check-item">

            <input
              type="checkbox"
              checked={tracker?.dinner_done || false}
              readOnly
            />

            Dinner

          </div>

        </div>
      </div>
      <div className="health-tip-card">

  <h2>💡 AI Health Tip</h2>

  <p>{healthTip}</p>

</div>
      </div>
      <div className="bottom-dashboard">
        {/* WATER */}
  <div className="water-card">
    <h3>💧 Water Intake</h3>
    <h2>{water} / 8 Glasses</h2>

    <button onClick={addWater}>
      + Add Glass
    </button>
  </div>
  
  {/* REPORTS */}
  <div className="report-section">

    <h2>📈 Analytics Reports</h2>

    <div className="report-buttons">

      <button
        className="report-btn"
        onClick={() =>
          setReportType(
            reportType === "daily" ? null : "daily"
          )
        }
      >
        📅 Daily Report
      </button>

      <button
        className="report-btn"
        onClick={() =>
          setReportType(
            reportType === "weekly" ? null : "weekly"
          )
        }
      >
        📊 Weekly Report
      </button>
        <button
          className="report-btn"
          onClick={fetchMealHistory}
        >
          🍽 Meal History
        </button>
    </div>

  </div>

</div>
{reportType === "daily" && (
  <div className="report-modal">

    <div className="report-content">

      <button
        className="close-btn"
        onClick={() => setReportType(null)}
      >
        ✖
      </button>

      <h1>📅 Daily Report</h1>

      <div className="graph-box">

        <h3>🔥 Today's Calories</h3>

        <h1>{consumed} kcal</h1>

        <p>Goal: {goal} kcal</p>

        <p>Remaining: {remaining} kcal</p>

      </div>

      <div className="graph-box">

        <h3>💧 Water Intake</h3>

        <h1>{water} / 8 Glasses</h1>

      </div>

    </div>

  </div>
)}
{/* WEEKLY REPORT */}

{reportType === "weekly" && (
  <div className="report-modal">

    <div className="report-content">

      <button
        className="close-btn"
        onClick={() => setReportType(null)}
      >
        ✖
      </button>

      <h1>📊 Weekly Report</h1>

      <div className="graph-box">

        <h3>🔥 Calories Consumed</h3>

        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="calories"
              stroke="#00C853"
            />
          </LineChart>
        </ResponsiveContainer>

      </div>

      <div className="graph-box">

        <h3>💧 Water Intake</h3>

        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={weeklyWater}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Bar
              dataKey="glasses"
              fill="#03A9F4"
            />
          </BarChart>
        </ResponsiveContainer>

      </div>

    </div>

  </div>
)}
      </div>
{showHistory && (

<div className="report-modal">

  <div className="report-content">

    <button
      className="close-btn"
      onClick={() => setShowHistory(false)}
    >
      ✖
    </button>

    <h1>🍽 Meal History</h1>

    {mealHistory.length === 0 ? (

      <p>No meals found.</p>

    ) : (

      mealHistory.map((meal,index)=>(

        <div
          key={index}
          className="history-card"
        >

          <h3>{meal.date}</h3>

          <p><b>{meal.meal_type}</b></p>

          <p>Calories: {meal.calories}</p>

          <pre>{meal.meal_plan}</pre>

        </div>

      ))

    )}

  </div>

</div>

)}
        {/* 🔥 MEAL FORM */}
        <div className="meal-form">

          <h3>🤖 Generate AI Meal Plan</h3>

          <select
            value={mealType}
            onChange={(e) => setMealType(e.target.value)}
          >

            <option value="">Meal Type</option>

            <option>Breakfast</option>

            <option>Lunch</option>

            <option>Dinner</option>

          </select>
        


          <input
            type="number"
            placeholder="Target Calories"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
          />



          <input
            type="text"
            placeholder="Allergies"
            value={allergy}
            onChange={(e) => setAllergy(e.target.value)}
          />



          <input
            type="text"
            placeholder="Specifications"
            value={spec}
            onChange={(e) => setSpec(e.target.value)}
          />



          <textarea
            placeholder="Available Ingredients"
            value={ingredients}
            onChange={(e) => setIngredients(e.target.value)}
          />



          <button onClick={handleGenerate}>

            Generate AI Meal

          </button>



          {/* 🔥 LOADING */}
          {loading && (

            <div className="loading-box">

              <div className="loader"></div>

              <p>Generating AI meal...</p>

            </div>
          )}



          {/* 🔥 RESULT */}
          {result && !loading && (

            <div className="result-box">

              <h3>🍽 AI Generated Nutrition Plan</h3>

              <pre className="meal-text">

                {result}

              </pre>



              {/* 🔥 NUTRITION */}
              <div className="nutrition-grid">

                <div className="nutrition-card">

                  <h3>💪 Protein</h3>

                  <p>{protein} g</p>

                </div>

                <div className="nutrition-card">

                  <h3>🍞 Carbs</h3>

                  <p>{carbs} g</p>

                </div>

                <div className="nutrition-card">

                  <h3>🥑 Fats</h3>

                  <p>{fats} g</p>

                </div>

              </div>



              {/* 🔥 PIE CHART */}
              <div className="chart-box">

                <h2>📊 Macro Distribution</h2>

                <ResponsiveContainer
                  width="100%"
                  height={350}
                >

                  <PieChart>

                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={120}
                      label
                    >

                      <Cell fill="#00C853" />

                      <Cell fill="#FF9800" />

                      <Cell fill="#FF5252" />

                    </Pie>

                    <Tooltip />

                  </PieChart>

                </ResponsiveContainer>

              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default HomePage;
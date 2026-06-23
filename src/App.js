import React, { useState } from "react";

import NutriGenWelcome from "./NutriGenWelcome";
import AuthChoice from "./AuthChoice";
import LoginPage from "./LoginPage";
import SignupPage from "./SignupPage";
import HealthForm from "./HealthForm";
import HomePage from "./HomePage";

function App() {

  // 🔥 PAGE CONTROL
  const [page, setPage] = useState("welcome");

  // 🔥 USER DATA
  const [username, setUsername] = useState("");
  const [healthData, setHealthData] = useState(null);

  // 🔥 AI MEAL PLAN
  const [mealPlan, setMealPlan] = useState("");
  
  console.log("Current Page:", page);
  return (

    <div>

      {/* WELCOME PAGE */}
      {page === "welcome" && (

        <NutriGenWelcome
          goToAuth={() => setPage("auth")}
        />
      )}

      {/* AUTH CHOICE */}
      {page === "auth" && (

        <AuthChoice
          goToLogin={() => setPage("login")}
          goToSignup={() => setPage("signup")}
        />
      )}

      {/* LOGIN PAGE */}
      {page === "login" && (

        <LoginPage
          goBack={() => setPage("auth")}
          goToHome={() => setPage("home")}
          setUsername={setUsername}
        />
      )}

      {/* SIGNUP PAGE */}
      {page === "signup" && (

        <SignupPage
          goBack={() => setPage("auth")}
          goToLogin={() => setPage("login")}
          goToHealth={() => setPage("health")}
          setUsername={setUsername}
        />
      )}

      {/* HEALTH FORM */}
      {page === "health" && (

        <HealthForm
          goBack={() => setPage("auth")}
          goToHome={() => setPage("home")}

          // 🔥 SAVE HEALTH DATA
          setHealthData={setHealthData}

          // 🔥 USERNAME
          username={username}

          // 🔥 STEP 14 ADDED
          setMealPlan={setMealPlan}
        />
      )}

      {/* HOME PAGE */}
      {page === "home" && (

        <HomePage
          username={username}

          goBack={() => setPage("auth")}

          healthData={healthData}

          goToEdit={() => setPage("health")}

          // 🔥 PASS AI MEAL PLAN
          mealPlan={mealPlan}
        />
      )}

    </div>
  );
}

export default App;
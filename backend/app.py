from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import requests
from datetime import date
from datetime import datetime

app = Flask(__name__)
CORS(app)

# ---------------- DATABASE SETUP ----------------
def init_db():

    conn = sqlite3.connect('users.db')
    c = conn.cursor()

    # USERS TABLE
    c.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT,
            email TEXT,
            password TEXT
        )
    ''')

    # HEALTH TABLE
    c.execute('''
        CREATE TABLE IF NOT EXISTS health (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            age TEXT,
            gender TEXT,
            height TEXT,
            weight TEXT,
            activity TEXT,
            diet TEXT,
            calorieGoal TEXT
        )
    ''')

    # DAILY TRACKER TABLE
    c.execute('''
        CREATE TABLE IF NOT EXISTS daily_tracker (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT,
            date TEXT,
            breakfast_done INTEGER DEFAULT 0,
            lunch_done INTEGER DEFAULT 0,
            dinner_done INTEGER DEFAULT 0,
            breakfast_calories INTEGER DEFAULT 0,
            lunch_calories INTEGER DEFAULT 0,
            dinner_calories INTEGER DEFAULT 0,
            total_consumed INTEGER DEFAULT 0
        )
    ''')
        # WATER TRACKER TABLE
    c.execute('''
        CREATE TABLE IF NOT EXISTS water_tracker (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT,
            date TEXT,
            glasses INTEGER DEFAULT 0
        )
    ''')
      #MEAL HISTORY
    c.execute("""
        CREATE TABLE IF NOT EXISTS meal_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT,
            meal_date TEXT,
            meal_type TEXT,
            calories INTEGER,
            meal_plan TEXT
        )
    """)
    conn.commit()
    conn.close()


# INITIALIZE DATABASE
init_db()



# ---------------- HOME ----------------
@app.route('/')
def home():

    return "Backend is running 🚀"



# ---------------- SIGNUP ----------------
@app.route('/api/signup', methods=['POST'])
def signup():

    data = request.json

    conn = sqlite3.connect('users.db')
    c = conn.cursor()

    c.execute(
        "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
        (
            data.get('username'),
            data.get('email'),
            data.get('password')
        )
    )

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Signup successful"
    })



# ---------------- LOGIN ----------------
@app.route('/api/login', methods=['POST'])
def login():

    data = request.json

    conn = sqlite3.connect('users.db')
    c = conn.cursor()

    c.execute(
        "SELECT * FROM users WHERE username=? AND password=?",
        (
            data.get('username'),
            data.get('password')
        )
    )

    user = c.fetchone()

    conn.close()

    if user:

        return jsonify({
            "message": "Login successful"
        })

    else:

        return jsonify({
            "message": "Invalid credentials"
        }), 401



# ---------------- SAVE / UPDATE HEALTH ----------------
@app.route('/api/form', methods=['POST'])
def save_health():

    data = request.json

    username = data.get('username')

    # SAFE CHECK
    if not username:

        return jsonify({
            "error": "Username missing"
        }), 400

    conn = sqlite3.connect('users.db')
    c = conn.cursor()

    # CHECK IF USER EXISTS
    c.execute(
        "SELECT * FROM health WHERE username=?",
        (username,)
    )

    existing = c.fetchone()

    # UPDATE EXISTING
    if existing:

        c.execute("""
            UPDATE health SET 
            age=?,
            gender=?,
            height=?,
            weight=?,
            activity=?,
            diet=?,
            calorieGoal=?
            WHERE username=?
        """, (
            data.get('age'),
            data.get('gender'),
            data.get('height'),
            data.get('weight'),
            data.get('activity'),
            data.get('diet'),
            data.get('calorieGoal'),
            username
        ))

    # INSERT NEW
    else:

        c.execute("""
            INSERT INTO health 
            (
                username,
                age,
                gender,
                height,
                weight,
                activity,
                diet,
                calorieGoal
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            username,
            data.get('age'),
            data.get('gender'),
            data.get('height'),
            data.get('weight'),
            data.get('activity'),
            data.get('diet'),
            data.get('calorieGoal')
        ))

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Health data saved successfully"
    })



# ---------------- GET USER HEALTH ----------------
@app.route('/api/user_health/<username>', methods=['GET'])
def get_user_health(username):

    conn = sqlite3.connect('users.db')
    c = conn.cursor()

    c.execute(
        "SELECT * FROM health WHERE username=?",
        (username,)
    )

    data = c.fetchone()

    conn.close()

    if data:

        return jsonify({
            "username": data[1],
            "age": data[2],
            "gender": data[3],
            "height": data[4],
            "weight": data[5],
            "activity": data[6],
            "diet": data[7],
            "calorieGoal": data[8]
        })

    else:

        return jsonify({})



# ---------------- AI MEAL GENERATION ----------------
@app.route('/api/generate-meal', methods=['POST'])
def generate_meal():

    try:

        data = request.get_json()

        # USER HEALTH DATA
        age = data.get("age")
        weight = data.get("weight")
        goal = data.get("goal")
        diet_type = data.get("dietType")

        # MEAL REQUEST DATA
        meal_type = data.get("mealType")
        meal_calories = data.get("mealCalories")
        allergy = data.get("allergy")
        ingredients = data.get("ingredients")
        specifications = data.get("specifications")

        # AI PROMPT
        prompt = f"""
You are an expert AI nutritionist.

Generate a personalized Indian meal plan.

USER HEALTH DETAILS:
- Age: {age}
- Weight: {weight}
- Daily Calorie Goal: {goal}
- Diet Type: {diet_type}

MEAL REQUIREMENTS:
- Meal Type: {meal_type}
- Target Meal Calories: {meal_calories}
- Allergies: {allergy}
- Ingredients Available: {ingredients}
- Specifications: {specifications}

IMPORTANT RULES:
- Use only available ingredients
- Avoid allergies completely
- Keep meal healthy
- Include exact nutrition values
- Use Indian foods
- Include recipe steps

RETURN FORMAT:

Meal Name:

Ingredients:

Recipe Steps:

Calories:

Protein:

Carbohydrates:

Fats:

Fiber:

Vitamins:

Minerals:
"""

        # CALL OLLAMA
        response = requests.post(
            "http://localhost:11434/api/generate",
            json={
                "model": "llama3.1:8b",
                "prompt": prompt,
                "stream": False
            },
    
        
        )

        result = response.json()

        print("OLLAMA RESPONSE:")
        print(result)

        generated_meal = result.get("response","")

        today = datetime.now().strftime("%d-%m-%Y")
        
        username = data.get("username")

        conn = sqlite3.connect("users.db")
        c = conn.cursor()

        c.execute("""
        INSERT INTO meal_history
        (
            username,
            meal_date,
            meal_type,
            calories,
            meal_plan
                  
        )
        VALUES (?, ?, ?, ?, ?)
        """,
        (
            username,
            today,
            meal_type,
            meal_calories,
            generated_meal
        ))

        conn.commit()
        conn.close()

        return jsonify({
            "meal": result.get("response", "")
        })

    except Exception as e:

        print("AI ERROR:", e)

        return jsonify({
            "error": "Meal generation failed"
        }), 500

#-------------------MEAL TABLE---------------
@app.route('/check-meal-table')
def check_meal_table():

    conn = sqlite3.connect('users.db')
    c = conn.cursor()

    c.execute("PRAGMA table_info(meal_history)")

    rows = c.fetchall()

    conn.close()

    return jsonify(rows)

# ---------------- SAVE DAILY MEAL ----------------
@app.route('/api/save-meal', methods=['POST'])
def save_meal():

    try:

        data = request.json

        username = data.get('username')
        meal_type = data.get('mealType')
        calories = int(data.get('calories'))

        today = str(date.today())

        conn = sqlite3.connect('users.db')
        c = conn.cursor()

        # CHECK TODAY ENTRY
        c.execute(
            "SELECT * FROM daily_tracker WHERE username=? AND date=?",
            (username, today)
        )

        existing = c.fetchone()

        # CREATE NEW DAY ENTRY
        if not existing:

            c.execute('''
                INSERT INTO daily_tracker (
                    username,
                    date
                )
                VALUES (?, ?)
            ''', (username, today))

        # BREAKFAST
        if meal_type == "Breakfast":

            c.execute('''
                UPDATE daily_tracker
                SET
                breakfast_done=1,
                breakfast_calories=?
                WHERE username=? AND date=?
            ''', (calories, username, today))

        # LUNCH
        elif meal_type == "Lunch":

            c.execute('''
                UPDATE daily_tracker
                SET
                lunch_done=1,
                lunch_calories=?
                WHERE username=? AND date=?
            ''', (calories, username, today))

        # DINNER
        elif meal_type == "Dinner":

            c.execute('''
                UPDATE daily_tracker
                SET
                dinner_done=1,
                dinner_calories=?
                WHERE username=? AND date=?
            ''', (calories, username, today))

        # UPDATE TOTAL CALORIES
        c.execute('''
            UPDATE daily_tracker
            SET total_consumed =
            breakfast_calories +
            lunch_calories +
            dinner_calories
            WHERE username=? AND date=?
        ''', (username, today))

        conn.commit()
        conn.close()

        return jsonify({
            "message": "Meal saved successfully"
        })

    except Exception as e:

        print(e)

        return jsonify({
            "error": "Meal save failed"
        }), 500



# ---------------- GET DAILY TRACKER ----------------
@app.route('/api/daily-tracker/<username>', methods=['GET'])
def get_daily_tracker(username):

    today = str(date.today())

    conn = sqlite3.connect('users.db')
    c = conn.cursor()

    c.execute(
        "SELECT * FROM daily_tracker WHERE username=? AND date=?",
        (username, today)
    )

    data = c.fetchone()

    conn.close()

    if data:

        return jsonify({
            "breakfast_done": data[3],
            "lunch_done": data[4],
            "dinner_done": data[5],
            "breakfast_calories": data[6],
            "lunch_calories": data[7],
            "dinner_calories": data[8],
            "total_consumed": data[9]
        })

    return jsonify({})
# ---------------- SAVE WATER ----------------
@app.route('/api/save-water', methods=['POST'])
def save_water():

    try:

        data = request.json

        username = data.get("username")

        glasses = int(data.get("glasses"))

        today = str(date.today())

        conn = sqlite3.connect('users.db')

        c = conn.cursor()

        c.execute(
            '''
            SELECT * FROM water_tracker
            WHERE username=? AND date=?
            ''',
            (
                username,
                today
            )
        )

        existing = c.fetchone()

        if existing:

            c.execute(
                '''
                UPDATE water_tracker
                SET glasses=?
                WHERE username=? AND date=?
                ''',
                (
                    glasses,
                    username,
                    today
                )
            )

        else:

            c.execute(
                '''
                INSERT INTO water_tracker
                (
                    username,
                    date,
                    glasses
                )
                VALUES (?, ?, ?)
                ''',
                (
                    username,
                    today,
                    glasses
                )
            )

        conn.commit()

        conn.close()

        return jsonify({
            "message": "Water updated"
        })

    except Exception as e:

        print(e)

        return jsonify({
            "error": "Water update failed"
        }), 500

# ---------------- GET WATER ----------------
@app.route('/api/get-water/<username>', methods=['GET'])
def get_water(username):

    try:

        today = str(date.today())

        conn = sqlite3.connect('users.db')

        c = conn.cursor()

        c.execute(
            '''
            SELECT glasses
            FROM water_tracker
            WHERE username=? AND date=?
            ''',
            (
                username,
                today
            )
        )

        data = c.fetchone()

        conn.close()

        if data:

            return jsonify({
                "glasses": data[0]
            })

        return jsonify({
            "glasses": 0
        })

    except Exception as e:

        print(e)

        return jsonify({
            "glasses": 0
        })
# ---------------- WEEKLY ANALYTICS ----------------
@app.route('/api/weekly-analytics/<username>', methods=['GET'])
def weekly_analytics(username):

    try:

        conn = sqlite3.connect('users.db')

        c = conn.cursor()

        # LAST 7 DAYS
        c.execute(
            '''
            SELECT
                date,
                total_consumed,
                breakfast_done,
                lunch_done,
                dinner_done
            FROM daily_tracker
            WHERE username=?
            ORDER BY date DESC
            LIMIT 7
            ''',
            (username,)
        )

        tracker_data = c.fetchall()

        # WATER DATA
        c.execute(
            '''
            SELECT
                date,
                glasses
            FROM water_tracker
            WHERE username=?
            ORDER BY date DESC
            LIMIT 7
            ''',
            (username,)
        )

        water_data = c.fetchall()

        conn.close()

        analytics = []

        for row in tracker_data:

            analytics.append({

                "date": row[0],

                "calories": row[1],

                "breakfast": row[2],

                "lunch": row[3],

                "dinner": row[4]
            })

        water = []

        for row in water_data:

            water.append({

                "date": row[0],

                "glasses": row[1]
            })

        return jsonify({

            "analytics": analytics,

            "water": water
        })

    except Exception as e:

        print(e)

        return jsonify({
            "error": "Analytics failed"
        }), 500
#-------HEALTH TIP--------------------
@app.route("/api/health_tip", methods=["GET"])
def get_health_tip():

    import requests

    prompt = """
    Generate one short healthy nutrition tip.
    Maximum 20 words.
    Do not use numbering.
    """

    response = requests.post(
        "http://localhost:11434/api/generate",
        json={
            "model": "llama3.1:8b",
            "prompt": prompt,
            "stream": False
        }
    )

    tip = response.json()["response"]

    return {"tip": tip}
#--------------MEAL HISTORY---------------------
# ---------------- MEAL HISTORY ----------------
@app.route('/api/meal-history/<username>', methods=['GET'])
def meal_history(username):

    try:

        conn = sqlite3.connect('users.db')
        c = conn.cursor()

        c.execute("""
            SELECT
                meal_date,
                meal_type,
                calories,
                meal_plan
            FROM meal_history
            WHERE username=?
            ORDER BY id DESC
        """, (username,))

        rows = c.fetchall()

        conn.close()

        history = []

        for row in rows:

            history.append({
                "date": row[0],
                "meal_type": row[1],
                "calories": row[2],
                "meal_plan": row[3]
            })

        return jsonify(history)

    except Exception as e:

        print("MEAL HISTORY ERROR:", e)

        return jsonify([])

# ---------------- GET ALL USERS ----------------
@app.route('/api/users', methods=['GET'])
def get_users():

    conn = sqlite3.connect('users.db')
    c = conn.cursor()

    c.execute("SELECT * FROM users")

    users = c.fetchall()

    conn.close()

    return jsonify(users)



# ---------------- DEBUG HEALTH ----------------
@app.route('/api/health', methods=['GET'])
def all_health():

    conn = sqlite3.connect('users.db')
    c = conn.cursor()

    c.execute("SELECT * FROM health")

    data = c.fetchall()

    conn.close()

    return jsonify(data)



# ---------------- RUN ----------------
if __name__ == '__main__':

    app.run(debug=True)
from flask import Flask, render_template_string, request, redirect, session, jsonify
import os, time, random

app = Flask(__name__, static_url_path='', static_folder='.')
app.secret_key = 'super_secret_ai_key'

# Mock Database / State
app_state = {
    'meals_saved': 1240,
    'co2_reduced': 850,
    'tax_deduction': 4250,
    'ngo_connections': 3,
    'active_surplus': []
}

@app.route('/')
def login():
    error = request.args.get('error')
    with open("login.html", "r", encoding="utf-8") as f:
        return render_template_string(f.read(), error=error)

@app.route('/auth', methods=['POST'])
def auth():
    username = request.form.get('username')
    password = request.form.get('password')
    
    if username and password:
        session['user'] = username
        return redirect('/dashboard')
        
    return redirect('/?error=Invalid Credentials. Please try again.')

@app.route('/dashboard')
def dashboard():
    with open("index.html", "r", encoding="utf-8") as f:
        return render_template_string(f.read(), state=app_state)

@app.route('/api/scan_food', methods=['POST'])
def scan_food():
    # Simulate an AI ML Pipeline detecting food
    time.sleep(1.5) 
    food_items = [
        {"item": "Cooked Pasta (Rotini)", "qty_kg": 4.5, "meals": 15, "confidence": "98%"},
        {"item": "Vegetable Mix", "qty_kg": 2.1, "meals": 7, "confidence": "94%"},
        {"item": "Fresh Bread Rolls", "qty_kg": 1.5, "meals": 5, "confidence": "99%"}
    ]
    
    return jsonify({"success": True, "findings": food_items, "total_meals": sum([f['meals'] for f in food_items])})

@app.route('/api/dispatch_volunteer', methods=['POST'])
def dispatch_volunteer():
    data = request.json
    meals_to_add = data.get('meals', 0) if data else 0
    
    # Update global database state permanently!
    app_state['meals_saved'] += meals_to_add
    
    # Calculate CO2 equivalent (approx 0.68 kg CO2 saved per meal)
    app_state['co2_reduced'] += round(meals_to_add * 0.68)
    
    # Calculate Tax write off (approx $3 per meal)
    app_state['tax_deduction'] += (meals_to_add * 3)
    
    time.sleep(2) # Network latency sim
    return jsonify({
        "success": True, 
        "message": "Matched! Volunteer 'Sam' dispatched.", 
        "new_state": app_state
    })

@app.route('/logout')
def logout():
    session.pop('user', None)
    return redirect('/')

if __name__ == '__main__':
    print("FoodBridge AI Backend Started!\nAccess portal at: http://localhost:8000")
    app.run(port=8000, debug=True)

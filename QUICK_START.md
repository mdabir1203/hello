# Quick Start Guide

## Testing the Application

### In WSL (Windows Subsystem for Linux)

1. **Make the test script executable:**
   ```bash
   chmod +x test_app.sh
   ```

2. **Run the test script:**
   ```bash
   bash test_app.sh
   ```

3. **Or test manually:**
   ```bash
   cd app
   python3 -c "from app import app; print('App works!')"
   ```

### Start the Application

**Option 1: Using Python (WSL)**
```bash
cd app
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
export FLASK_APP=app.py
flask run --host=0.0.0.0 --port=8000
```

**Option 2: Using Docker (from Windows or WSL)**
```bash
docker-compose up -d
```

Then open http://localhost:8000 in your browser.

## What the Test Script Does

The `test_app.sh` script verifies:

1. ✅ **Python Syntax** - Ensures no syntax errors in app.py
2. ✅ **Module Import** - Confirms the Flask app can be imported
3. ✅ **Data File** - Checks if IP addresses CSV exists
4. ✅ **Dependencies** - Verifies requirements.txt is present
5. ✅ **API Endpoints** - Tests all three endpoints work:
   - `GET /api/tasks`
   - `GET /api/proxies`
   - `POST /api/deploy`
6. ✅ **Dockerfile** - Validates Docker configuration

## Pushing to GitHub

1. **Initialize git (if not already done):**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Task Deployment Planner"
   ```

2. **Create a new repository on GitHub**, then:
   ```bash
   git remote add origin https://github.com/yourusername/your-repo-name.git
   git branch -M main
   git push -u origin main
   ```

3. **The GitHub Actions CI/CD will automatically:**
   - Lint the code
   - Test the application
   - Build the Docker image
   - Verify everything works

## Troubleshooting

- **"Module not found"**: Run `pip install -r requirements.txt`
- **"File not found"**: Ensure `app/data/ip_addresses.csv` exists
- **Port already in use**: Change port in docker-compose.yml or use `flask run --port=8001`


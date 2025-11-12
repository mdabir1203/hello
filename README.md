# Task Deployment Planner

A production-ready Flask web application for mapping tasks to proxy IPs and orchestrating deployments. Built with singleton factory patterns, fetch-based API client, and containerized deployment.

## 🏗️ Architecture

- **Backend**: Flask REST API with singleton factory pattern for data management
- **Frontend**: Vanilla JavaScript with singleton API client using fetch
- **Containerization**: Docker with health checks and volume mounting
- **CI/CD**: GitHub Actions for automated testing and builds

## 📁 Project Layout

```
.
├── app/
│   ├── app.py              # Flask application with singleton factory
│   ├── requirements.txt    # Python dependencies
│   ├── Dockerfile          # Container definition
│   ├── .dockerignore       # Docker build exclusions
│   ├── data/
│   │   └── ip_addresses.csv  # Proxy list (CSV format)
│   └── static/
│       ├── index.html      # Main UI
│       ├── app.js          # Frontend logic with singleton API client
│       └── styles.css      # Styling
├── docker-compose.yml      # Docker Compose configuration
├── .github/
│   └── workflows/
│       └── ci.yml          # CI/CD pipeline
└── README.md

```

## 🚀 Quick Start

### Prerequisites

- **Docker** (recommended) or **Python 3.11+**
- **Docker Compose** (optional, for easier local testing)

### Option 1: Docker Compose (Recommended)

```bash
# Clone the repository
git clone <your-repo-url>
cd shadowmap-security-scan

# Ensure your IP file is in app/data/ip_addresses.csv
# Or update docker-compose.yml to mount your file

# Start the application
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the application
docker-compose down
```

The application will be available at **http://localhost:8000**

### Option 2: Docker (Standalone)

```bash
cd app

# Build the image
docker build -t task-deployment-planner .

# Run the container
docker run -d \
  -p 8000:8000 \
  -e IP_DATA_DIR=/data \
  -v $(pwd)/data/ip_addresses.csv:/data/ip_addresses.csv:ro \
  --name task-deployment-planner \
  task-deployment-planner

# View logs
docker logs -f task-deployment-planner

# Stop and remove
docker stop task-deployment-planner
docker rm task-deployment-planner
```

**Windows PowerShell:**
```powershell
docker run -d `
  -p 8000:8000 `
  -e IP_DATA_DIR=/data `
  -v ${PWD}/data/ip_addresses.csv:/data/ip_addresses.csv:ro `
  --name task-deployment-planner `
  task-deployment-planner
```

### Option 3: Local Python Development

```bash
cd app

# Create virtual environment
python -m venv .venv

# Activate virtual environment
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# Windows CMD:
.venv\Scripts\activate.bat
# macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set environment variables (optional)
$env:FLASK_APP="app.py"
$env:IP_DATA_DIR="data"
$env:MAX_TASKS="100"

# Run the application
flask run --host=0.0.0.0 --port=8000
```

Open **http://localhost:8000** in your browser.

## 🔧 Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `IP_DATA_DIR` | `app/data` | Directory containing the proxy CSV file |
| `IP_FILE_NAME` | `ip_addresses.csv` | Name of the CSV file |
| `MAX_TASKS` | `100` | Maximum number of tasks to generate |
| `FLASK_APP` | `app.py` | Flask application entry point |
| `FLASK_RUN_HOST` | `0.0.0.0` | Host to bind Flask server |
| `FLASK_RUN_PORT` | `8000` | Port to bind Flask server |

### IP Address File Format

The CSV file must have the following headers:

```csv
ipAddress,port,username,password,used,provider
185.230.245.187,11200,username,password,false,geo.iproyal.com
```

## 🧪 Testing

### Manual Testing

1. **Start the application** (using any method above)
2. **Open http://localhost:8000** in your browser
3. **Test the workflow:**
   - Click "Select First 100 Tasks" to select tasks
   - Assign a proxy to each selected task using the dropdown
   - Click "Deploy Selected" to trigger deployment
   - Verify the status message shows successful deployment

### API Testing

```bash
# Test tasks endpoint
curl http://localhost:8000/api/tasks

# Test proxies endpoint
curl http://localhost:8000/api/proxies

# Test deployment endpoint
curl -X POST http://localhost:8000/api/deploy \
  -H "Content-Type: application/json" \
  -d '{"assignments": [{"taskId": 1, "proxyId": 0}]}'
```

### Docker Health Check

```bash
# Check container health
docker ps

# Test health endpoint (if curl is available in container)
docker exec task-deployment-planner curl -f http://localhost:8000/api/tasks
```

## 🔐 Security Considerations

⚠️ **Important**: Before deploying to production:

1. **Authentication**: Add authentication middleware (JWT, OAuth, etc.)
2. **Authorization**: Implement RBAC for task/proxy access
3. **Secrets Management**: Use a secrets manager (Vault, AWS Secrets Manager) for proxy credentials
4. **HTTPS**: Enable TLS/SSL termination via reverse proxy (Nginx, Traefik)
5. **Rate Limiting**: Implement rate limiting on API endpoints
6. **Input Validation**: Enhance validation for deployment payloads
7. **Audit Logging**: Log all deployment actions for compliance
8. **CORS**: Configure CORS policies for production domains

## 📊 Workflow

1. **Enter Website**: Navigate to the web interface
2. **Choose Task/IP**: Select tasks and assign proxy IPs from dropdowns
3. **Deploy**: Click "Deploy Selected" to schedule deployments
4. **Select Resources**: (Future enhancement) Choose resources after deployment

## 🛠️ Development

### Code Structure

- **Singleton Factory Pattern**: `DataRepositoryFactory` ensures single instance of data loading
- **API Client Singleton**: Frontend uses singleton pattern for consistent fetch calls
- **Separation of Concerns**: Clear separation between data loading, API endpoints, and UI

### Adding New Features

1. **New Endpoints**: Add routes in `app/app.py`
2. **Frontend Changes**: Update `app/static/app.js` and `app/static/index.html`
3. **Styling**: Modify `app/static/styles.css`

### Running Tests

```bash
# Install test dependencies
pip install pytest pytest-cov flake8

# Run linter
flake8 app/

# Run tests (when test files are added)
pytest app/tests/
```

## 🚢 Deployment

### GitHub Actions CI/CD

The repository includes a GitHub Actions workflow (`.github/workflows/ci.yml`) that:

- Lints Python code
- Tests application startup
- Builds Docker image
- Tests container health

### Production Deployment

1. **Build and push Docker image:**
   ```bash
   docker build -t your-registry/task-deployment-planner:latest ./app
   docker push your-registry/task-deployment-planner:latest
   ```

2. **Deploy to your infrastructure** (Kubernetes, ECS, etc.)

3. **Configure environment variables** and mount secrets

4. **Set up reverse proxy** with TLS termination

## 📝 API Endpoints

### `GET /api/tasks`
Returns list of available tasks.

**Response:**
```json
[
  {
    "id": 1,
    "name": "Task 1",
    "description": "Placeholder description for Task 1."
  }
]
```

### `GET /api/proxies`
Returns list of available proxy IPs.

**Response:**
```json
[
  {
    "ipAddress": "185.230.245.187",
    "port": "11200",
    "username": "user",
    "password": "pass",
    "used": false,
    "provider": "geo.iproyal.com"
  }
]
```

### `POST /api/deploy`
Schedules deployment for selected task-proxy pairs.

**Request:**
```json
{
  "assignments": [
    {"taskId": 1, "proxyId": 0},
    {"taskId": 2, "proxyId": 1}
  ]
}
```

**Response:**
```json
{
  "status": "scheduled",
  "count": 2,
  "assignments": [
    {"taskId": 1, "proxyId": 0},
    {"taskId": 2, "proxyId": 1}
  ]
}
```

## 🐛 Troubleshooting

### Container won't start
- Check if port 8000 is already in use
- Verify IP file exists and is readable
- Check Docker logs: `docker logs task-deployment-planner`

### API returns 404
- Ensure Flask app is running
- Check that routes are registered correctly
- Verify static files are being served

### Proxies not loading
- Verify CSV file format matches expected schema
- Check file permissions
- Ensure file path is correct in environment variables

## 📄 License

[Add your license here]

## 🤝 Contributing

[Add contribution guidelines here]

## 📧 Support

[Add support contact information here]

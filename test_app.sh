#!/bin/bash
# Test script for Task Deployment Planner
# Run this in WSL: bash test_app.sh

set -e  # Exit on error

echo "🧪 Testing Task Deployment Planner Application"
echo "=============================================="

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

cd app

echo -e "\n${YELLOW}1. Checking Python syntax...${NC}"
python3 -m py_compile app.py
echo -e "${GREEN}✓ Python syntax is valid${NC}"

echo -e "\n${YELLOW}2. Testing app import...${NC}"
python3 -c "from app import app; print('✓ App imports successfully')"
echo -e "${GREEN}✓ App module imports without errors${NC}"

echo -e "\n${YELLOW}3. Checking if IP data file exists...${NC}"
if [ -f "data/ip_addresses.csv" ]; then
    echo -e "${GREEN}✓ IP data file found${NC}"
    echo "   File: data/ip_addresses.csv"
    echo "   Lines: $(wc -l < data/ip_addresses.csv)"
else
    echo -e "${RED}✗ IP data file not found at data/ip_addresses.csv${NC}"
    echo "   You may need to create or mount this file"
fi

echo -e "\n${YELLOW}4. Checking dependencies...${NC}"
if [ -f "requirements.txt" ]; then
    echo -e "${GREEN}✓ requirements.txt found${NC}"
    echo "   Dependencies:"
    cat requirements.txt | sed 's/^/     - /'
else
    echo -e "${RED}✗ requirements.txt not found${NC}"
fi

echo -e "\n${YELLOW}5. Testing Flask app initialization...${NC}"
python3 << EOF
from app import app
with app.test_client() as client:
    # Test tasks endpoint
    response = client.get('/api/tasks')
    if response.status_code == 200:
        print('✓ GET /api/tasks works')
    else:
        print(f'✗ GET /api/tasks returned {response.status_code}')
    
    # Test proxies endpoint
    response = client.get('/api/proxies')
    if response.status_code == 200:
        print('✓ GET /api/proxies works')
    else:
        print(f'✗ GET /api/proxies returned {response.status_code}')
    
    # Test deploy endpoint
    response = client.post('/api/deploy', 
                          json={'assignments': [{'taskId': 1, 'proxyId': 0}]},
                          content_type='application/json')
    if response.status_code == 200:
        print('✓ POST /api/deploy works')
    else:
        print(f'✗ POST /api/deploy returned {response.status_code}')
EOF

echo -e "\n${YELLOW}6. Checking Dockerfile...${NC}"
if [ -f "Dockerfile" ]; then
    echo -e "${GREEN}✓ Dockerfile found${NC}"
    # Basic syntax check
    if grep -q "FROM python" Dockerfile; then
        echo -e "${GREEN}✓ Dockerfile has valid base image${NC}"
    fi
else
    echo -e "${RED}✗ Dockerfile not found${NC}"
fi

echo -e "\n${GREEN}=============================================="
echo "✅ All tests completed!"
echo "==============================================${NC}"
echo ""
echo "Next steps:"
echo "  1. Review any warnings above"
echo "  2. Test the app: cd app && python3 -m flask run"
echo "  3. Or use Docker: docker-compose up"
echo "  4. Push to GitHub when ready"


#!/bin/bash

# Deployment script for Yandex Cloud VM
# Usage: ./deploy.sh [VM_IP] [SSH_USER]

set -e

# Configuration
VM_IP="${1:-158.160.186.216}"
SSH_USER="${2:-ubuntu}"
SSH_KEY="$HOME/.ssh/yandex_cloud"
APP_NAME="business-school-schedule"
REMOTE_DIR="/home/$SSH_USER/$APP_NAME"

echo "🚀 Starting deployment to $VM_IP..."

# Build the application locally
echo "📦 Building application..."
npm run build

# Create deployment archive
echo "📦 Creating deployment archive..."
tar -czf /tmp/$APP_NAME.tar.gz \
    --exclude='node_modules' \
    --exclude='.git' \
    --exclude='.env' \
    --exclude='/tmp' \
    .

# Copy files to server
echo "📤 Copying files to server..."
scp -i $SSH_KEY /tmp/$APP_NAME.tar.gz $SSH_USER@$VM_IP:/tmp/

# Deploy on server
echo "🔧 Deploying on server..."
ssh -i $SSH_KEY $SSH_USER@$VM_IP << 'ENDSSH'
set -e

APP_NAME="business-school-schedule"
REMOTE_DIR="/home/$USER/$APP_NAME"

# Create directory if it doesn't exist
mkdir -p $REMOTE_DIR

# Extract files
cd $REMOTE_DIR
tar -xzf /tmp/$APP_NAME.tar.gz
rm /tmp/$APP_NAME.tar.gz

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "📦 Installing Docker..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sudo sh get-docker.sh
    sudo usermod -aG docker $USER
    rm get-docker.sh
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "📦 Installing Docker Compose..."
    sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
fi

# Stop and remove old containers
echo "🛑 Stopping old containers..."
docker-compose down || true

# Build and start new containers
echo "🏗️  Building and starting containers..."
docker-compose up -d --build

# Show container status
echo "✅ Deployment complete!"
docker-compose ps

ENDSSH

# Clean up
rm /tmp/$APP_NAME.tar.gz

echo "✅ Deployment finished successfully!"
echo "🌐 Application is running at: http://$VM_IP"
echo "📊 Check status: ssh $SSH_USER@$VM_IP 'cd $REMOTE_DIR && docker-compose ps'"

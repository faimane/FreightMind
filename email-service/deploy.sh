#!/bin/bash

# FreightMind Email Service Deployment Script
# Production-ready deployment with all enterprise features

set -e

echo "🚀 FreightMind Email Service Deployment"
echo "========================================"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker and try again."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose and try again."
    exit 1
fi

# Check for environment file
if [ ! -f .env ]; then
    echo "❌ Environment file (.env) not found."
    echo "Please copy .env.example to .env and configure your settings."
    exit 1
fi

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p logs
mkdir -p redis-data
mkdir -p prometheus-data
mkdir -p grafana-data

# Set proper permissions
chmod 755 logs redis-data prometheus-data grafana-data

# Build the application
echo "🔨 Building application..."
npm install --production

# Create network if it doesn't exist
echo "🌐 Creating Docker network..."
docker network create freightmind-network 2>/dev/null || echo "Network already exists"

# Function to deploy based on profile
deploy_service() {
    local profile=$1
    echo "🚀 Deploying FreightMind Email Service with profile: $profile"
    
    if [ "$profile" = "monitoring" ]; then
        docker-compose --profile monitoring up -d
    else
        docker-compose up -d
    fi
    
    echo "✅ Deployment completed!"
    echo ""
    echo "📊 Service Status:"
    docker-compose ps
    
    echo ""
    echo "🔗 Access Points:"
    echo "  • Email Service API: http://localhost"
    echo "  • Health Check: http://localhost/health"
    echo "  • Queue Stats: http://localhost/email/queue-stats"
    
    if [ "$profile" = "monitoring" ]; then
        echo "  • Prometheus: http://localhost:9090"
        echo "  • Grafana: http://localhost:3000 (admin/admin)"
    fi
    
    echo ""
    echo "📋 Useful Commands:"
    echo "  • View logs: docker-compose logs -f"
    echo "  • Scale workers: docker-compose up -d --scale email-worker=3"
    echo "  • Stop services: docker-compose down"
    echo "  • Update services: docker-compose pull && docker-compose up -d"
}

# Check command line arguments
case "${1:-standard}" in
    "standard")
        deploy_service "standard"
        ;;
    "monitoring")
        deploy_service "monitoring"
        ;;
    "stop")
        echo "🛑 Stopping FreightMind Email Service..."
        docker-compose --profile monitoring down
        echo "✅ Services stopped"
        ;;
    "restart")
        echo "🔄 Restarting FreightMind Email Service..."
        docker-compose restart
        echo "✅ Services restarted"
        ;;
    "logs")
        echo "📋 Showing service logs..."
        docker-compose logs -f
        ;;
    "status")
        echo "📊 Service Status:"
        docker-compose ps
        ;;
    "update")
        echo "🔄 Updating FreightMind Email Service..."
        docker-compose pull
        docker-compose up -d
        echo "✅ Services updated"
        ;;
    *)
        echo "Usage: $0 [standard|monitoring|stop|restart|logs|status|update]"
        echo ""
        echo "Commands:"
        echo "  standard   - Deploy email service only (default)"
        echo "  monitoring - Deploy with Prometheus and Grafana"
        echo "  stop       - Stop all services"
        echo "  restart    - Restart all services"
        echo "  logs       - Show service logs"
        echo "  status     - Show service status"
        echo "  update     - Update and restart services"
        exit 1
        ;;
esac

## Docker Compose Deployment

This project includes Docker Compose configuration for easy deployment.

### Quick Start
```bash
# Build and start all services
docker-compose up --build -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Stop services
docker-compose down

Services

    Application: Built from source using Dockerfile

    MongoDB: Official MongoDB container with persistent storage

Environment Variables

Create .env file for custom configuration (see .env.example).
Health Checks

    Application: http://localhost:3000/health

    MongoDB: Automatic health checks

Volumes

    MongoDB data: mongodb_data volume

    Application data: ./data directory

    Backups: ./backups directory

Network

Custom bridge network nodevault-network for secure inter-container communication.

For detailed setup, see DOCKER_COMPOSE_SETUP.md.

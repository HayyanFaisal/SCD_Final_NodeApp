# 🐋 Docker Hub Images

### Application Image
| Property | Value |
|----------|-------|
| **Repository** | `hayyanfaisal/nodevault-app` |
| **Tags** | `1.0.0`, `latest` |
| **Pull Command** | `docker pull hayyanfaisal/nodevault-app:1.0.0` |
| **Docker Hub URL** | https://hub.docker.com/r/hayyanfaisal/nodevault-app |
| **Size** | ~180MB |

### MongoDB Image (Dependency)
| Property | Value |
|----------|-------|
| **Repository** | `mongo` |
| **Tag** | `latest` |
| **Pull Command** | `docker pull mongo:latest` |

# Pull and run the application
docker run -d -p 3000:3000 hayyanfaisal/nodevault-app:1.0.0

# Or with MongoDB:
docker run -d --name mongodb -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password123 \
  mongo:latest

docker run -d --name app -p 3000:3000 --link mongodb \
  -e MONGODB_URI="mongodb://admin:password123@mongodb:27017/nodevault" \
  hayyanfaisal/nodevault-app:1.0.0

# Pull and run the application
docker run -d -p 3000:3000 hayyanfaisal/nodevault-app:1.0.0

# Or with MongoDB:
docker run -d --name mongodb -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password123 \
  mongo:latest

docker run -d --name app -p 3000:3000 --link mongodb \
  -e MONGODB_URI="mongodb://admin:password123@mongodb:27017/nodevault" \
  hayyanfaisal/nodevault-app:1.0.0

# Getting Started - External Content Proxy

Quick guide to get the external content proxy running.

## Prerequisites

- Node.js and npm installed
- Docker available for building
- Access to a UR robot or simulator

## 5-Minute Setup

### Step 1: Configure Your Server

Edit `proxy-test-backend/nginx.conf` and set your server IP:

```nginx
# Find these lines and replace YOUR_SERVER_IP:
proxy_pass http://YOUR_SERVER_IP:3000;
```

**Example:**
```nginx
proxy_pass http://192.168.1.100:3000;
```

### Step 2: Build

```bash
npm install
npm run build-arm
```

### Step 3: Deploy

```bash
npm run install-urcap -- --host <robot-ip>
```

### Step 4: Test

1. Open PolyScope on the robot
2. Add the "Proxy Test App" application node
3. Your external content should display in the iframe

## Using the Test Server

If you don't have an external server, use the included test server:

**On your Windows/Mac/Linux machine:**

```bash
cd host-test-server
node server.js

OR

python -m http.server 3000 --bind 0.0.0.0
```

Note your IP address from the output, then configure nginx to use it.

## Troubleshooting

### Nothing shows in iframe

```bash
# SSH to robot and check:
docker ps | grep proxy-test-backend
docker logs <container-id>
```

### Can't reach external server

From the robot, verify connectivity:
```bash
curl http://YOUR_SERVER_IP:3000
```

If this fails, check:
- Server is running
- Firewall allows connections
- IP address is correct

## Next Steps

- Read the full [README.md](README.md) for detailed configuration
- See `host-test-server/README.md` for test server options
- Check `proxy-test-backend/nginx.conf` for advanced proxy settings

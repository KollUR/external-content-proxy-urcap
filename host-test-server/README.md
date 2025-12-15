# Test Server for Development

A simple test server to run on your development machine for testing the proxy sample.

## Quick Start

### Option 1: Node.js (Recommended)

```bash
node server.js
```

The server will display your network IP addresses. Use one of these in the nginx configuration.

### Option 2: Python (No Dependencies)

```bash
python -m http.server 3000 --bind 0.0.0.0
```

Note: Python server doesn't support the `/health` or `/api/test` endpoints.

### Option 3: Windows Scripts

```powershell
# PowerShell
.\start-server.ps1

# Command Prompt
start-server.bat
```

## Configuration

After starting the server, configure nginx to point to your IP:

1. Note your IP from the server output (e.g., `192.168.1.100`)
2. Edit `proxy-test-backend/nginx.conf`
3. Replace `YOUR_SERVER_IP` with your IP:
   ```nginx
   proxy_pass http://192.168.1.100:3000;
   ```
4. Rebuild and deploy the URCap

## Endpoints

| Endpoint | Description |
|----------|-------------|
| `/` | Interactive test page |
| `/health` | Returns "OK" (Node.js only) |
| `/api/test` | JSON response with request info (Node.js only) |

## Features

The Node.js test server simulates a real external server with:

- **X-Frame-Options: SAMEORIGIN** - Would block direct iframe embedding
- **CSP: frame-ancestors 'self'** - Would block direct iframe embedding  
- **SameSite cookies** - Would be blocked as third-party

These restrictions are bypassed by the nginx proxy, demonstrating the sample's purpose.

## Firewall Note

If the robot can't connect, allow port 3000 through your firewall:

**Windows PowerShell (Admin):**
```powershell
New-NetFirewallRule -DisplayName "Test Server" -Direction Inbound -Port 3000 -Protocol TCP -Action Allow
```

**Linux:**
```bash
sudo ufw allow 3000/tcp
```

## Verifying Connectivity

From the robot:
```bash
curl http://YOUR_IP:3000/
curl http://YOUR_IP:3000/health
```

Both should return content without errors.

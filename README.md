# External Content Proxy Sample

This URCap sample demonstrates how to embed external webserver content in an iframe, bypassing third-party cookie restrictions and Content Security Policy (CSP) blocks using an Nginx reverse proxy.

## Problem Statement

When embedding external web content in an iframe within a URCap, you may encounter:

| Issue | Cause |
|-------|-------|
| **Third-party cookie blocking** | Modern browsers block cookies from different origins |
| **CSP restrictions** | External servers with `frame-ancestors 'self'` prevent iframe embedding |
| **CORS issues** | Browser blocks cross-origin requests |

## Solution

This sample uses an **Nginx reverse proxy** running in a Docker container on the robot to:

- Make external content appear as **same-origin**
- Rewrite cookies from third-party to **first-party**
- Bypass CSP and CORS restrictions
- Work in **read-only container environments**

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Robot Environment                                          │
│                                                             │
│  ┌──────────────────────┐                                  │
│  │  Angular Frontend    │                                  │
│  │  (Application Node)  │                                  │
│  └──────────┬───────────┘                                  │
│             │                                               │
│             │ Request: /<vendor>/<urcap>/<container>/...   │
│             ▼                                               │
│  ┌──────────────────────┐      ┌────────────────────┐      │
│  │  URCap Gateway       │─────▶│  Nginx Proxy       │      │
│  │                      │      │  (Port 40404)      │      │
│  └──────────────────────┘      └─────────┬──────────┘      │
│                                          │                  │
└──────────────────────────────────────────┼──────────────────┘
                                           │
                                           │ Forward & rewrite
                                           ▼
                                ┌────────────────────┐
                                │ External Webserver │
                                │ (Your server)      │
                                └────────────────────┘
```

## Quick Start

### 1. Configure External Server URL

Edit `proxy-test-backend/nginx.conf` and replace `YOUR_SERVER_IP` with your server's IP:

```nginx
proxy_pass http://YOUR_SERVER_IP:3000;
```

### 2. Build the URCap

```bash
npm install
npm run build    
```

### 3. Deploy to Robot

```bash
npm run install-urcap -- --host <robot-ip>
```

### 4. Test

Open PolyScope and add the Proxy Test application node. External content should display in the iframe.

## Project Structure

```
proxy-test/
├── proxy-test-backend/           # Nginx proxy container
│   ├── Dockerfile                # Read-only optimized container
│   └── nginx.conf                # Proxy configuration (edit this!)
│
├── proxy-test-frontend/          # Angular frontend
│   └── src/app/components/
│       └── proxy-test-app/       # Application node component
│
├── host-test-server/             # Optional test server for development
│   ├── server.js                 # Node.js test server
│   ├── index.html                # Test page
│   └── start-server.bat          # Windows start script
│
├── manifest.yaml                 # URCap configuration with ingress
└── package.json                  # Build scripts
```

## Configuration

### Changing the External Server

1. Open `proxy-test-backend/nginx.conf`
2. Find the `proxy_pass` directives
3. Replace `YOUR_SERVER_IP:3000` with your server's address
4. Rebuild: `npm run build-arm`

### Common Server Examples

| Service | Configuration |
|---------|---------------|
| Grafana | `proxy_pass http://192.168.1.100:3000;` |
| Node-RED | `proxy_pass http://192.168.1.100:1880;` |
| Camera Stream | `proxy_pass http://192.168.1.100:8080;` |
| Custom App | `proxy_pass http://your-server:port;` |

### Adding Multiple Servers

Add additional location blocks in `nginx.conf`:

```nginx
location /proxy/grafana/ {
    rewrite ^/proxy/grafana/(.*)$ /$1 break;
    proxy_pass http://grafana-server:3000;
    # ... other settings
}

location /proxy/camera/ {
    rewrite ^/proxy/camera/(.*)$ /$1 break;
    proxy_pass http://camera-ip:8080;
    # ... other settings
}
```

## How It Works

### 1. Frontend Requests Content

The Angular component constructs a URL using the URCap ingress pattern:

```typescript
this.backendUrl = this.applicationAPI.getContainerContributionURL(
    VENDOR_ID, URCAP_ID, 'proxy-test-backend', 'proxy-api'
);
// Result: <host>/sko-inc/proxy-test/proxy-test-backend/proxy-api
```

### 2. URCap Gateway Routes Request

The gateway matches the ingress path and forwards to the container on port 40404.

**manifest.yaml:**
```yaml
ingress:
  - id: proxy-api
    containerPort: 40404
    protocol: http
    proxyUrl: /
```

### 3. Nginx Proxies to External Server

Nginx forwards the request and rewrites cookies:

```nginx
location /proxy/ {
    rewrite ^/proxy/(.*)$ /$1 break;
    proxy_pass http://YOUR_SERVER_IP:3000;
    proxy_cookie_path / /proxy/;
}
```

### 4. Content Displays Without Issues

- ✅ Cookies appear as first-party
- ✅ Same-origin (no CORS issues)
- ✅ CSP restrictions bypassed

## Development Testing

### Using the Included Test Server

A test server is included in `host-test-server/` for development:

**On your host machine (Windows/Mac/Linux):**

```bash
cd host-test-server
node server.js
```

Then configure nginx to point to your machine's IP.

### Testing on Robot

```bash
# SSH to robot
ssh root@<robot-ip>

# Check container is running
docker ps | grep proxy-test-backend

# Check logs
docker logs $(docker ps -q --filter "ancestor=proxy-test-backend")

# Test the proxy endpoint
curl http://localhost/<vendor>/<urcap>/<container>/<ingress>/proxy/
```

## Troubleshooting

### Iframe shows blank/error

1. **Check container is running:**
   ```bash
   docker ps | grep proxy-test-backend
   ```

2. **Check nginx logs:**
   ```bash
   docker logs <container-id>
   ```

3. **Verify external server is reachable from robot:**
   ```bash
   curl http://YOUR_SERVER_IP:3000
   ```

### "Connection refused" error

- Verify external server is running
- Check firewall allows the connection
- Ensure the IP in `nginx.conf` is correct

### Content flickering

The component caches the iframe URL to prevent re-renders. If you experience flickering, ensure you're not calling `getProxiedUrl()` in a way that creates new objects.

## Read-Only Container Support

This sample is optimized for read-only container environments:

| Feature | Implementation |
|---------|----------------|
| PID file | Writes to `/dev/null` |
| Temp directories | Pre-created at build time |
| Entrypoint | Disabled (direct nginx execution) |
| Logging | stdout/stderr only |
| Buffering | Disabled (memory only) |

## Extending This Sample

### Adding Health Checks

You can add a pre-flight health check before loading the iframe:

```typescript
async checkBackendHealth(): Promise<boolean> {
    try {
        const response = await fetch(`${location.protocol}//${this.backendUrl}/health`);
        return response.ok;
    } catch {
        return false;
    }
}
```

### Custom Styling

The frontend uses UR UI components. Customize in:
- `proxy-test-app.component.html` - Layout
- `proxy-test-app.component.scss` - Styles
- `src/assets/i18n/en.json` - Translations

### Multiple Iframe Support

Create additional methods for different content sources:

```typescript
getGrafanaUrl(): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(
        `${location.protocol}//${this.backendUrl}/proxy/grafana/`
    );
}
```

## Use Cases

- **Dashboards**: Embed Grafana, custom analytics
- **Camera feeds**: Display RTSP/HTTP camera streams
- **Documentation**: Show API docs, manuals
- **Third-party tools**: Integrate Node-RED, monitoring tools
- **Legacy systems**: Embed older web interfaces

## Security Considerations

1. **Only proxy trusted sources** - The proxy has access to the robot network
2. **Use iframe sandbox** - Already configured with appropriate permissions
3. **Monitor bandwidth** - All traffic flows through the robot
4. **Keep nginx updated** - Rebuild periodically with latest `nginx:alpine`

## License

See LICENSE file for details.

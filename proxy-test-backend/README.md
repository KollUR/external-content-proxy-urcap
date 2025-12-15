# Proxy Test Backend - Nginx Reverse Proxy

This Nginx-based reverse proxy is optimized for **read-only container environments** and enables embedding external webserver content without third-party cookie issues.

## 🎯 Purpose

Makes external webserver content appear as same-origin by:
- Forwarding requests from `/proxy/` to external server
- Rewriting cookies to first-party
- Handling WebSocket connections
- Working in read-only filesystems

## ⚙️ Configuration

### Change External Server URL

Edit `nginx.conf` line ~57:

```nginx
# Current (example):
proxy_pass http://192.168.1.100:3000;

# Change to your server:
proxy_pass http://YOUR_SERVER_URL:PORT;
```

**Common examples:**
- Grafana: `http://grafana:3000`
- Node-RED: `http://node-red:1880`
- Custom: `http://192.168.1.100:8080`
- HTTPS: `https://secure-server.com`

## 🔧 Files

### `Dockerfile`
Builds read-only compatible container:
- Pre-creates temp directories with correct ownership
- Disables default entrypoint (causes read-only errors)
- Uses `nginx:alpine` base image

### `nginx.conf`
Configured for read-only mode:
- PID file → `/dev/null` (no file writes)
- Temp directories → Pre-created at build time
- Logging → stdout/stderr (Docker captures)
- Buffering → Disabled (memory only)

## 🧪 Testing

### Local Test

```bash
# Build
docker build -t proxy-test-backend:latest .

# Run in read-only mode
docker run --rm --read-only -p 40404:40404 proxy-test-backend:latest

# Test
curl http://localhost:40404/health   # Returns: healthy
curl http://localhost:40404/proxy/   # Returns: external content
```

### Test on Robot

```bash
docker ps | grep proxy-test-backend
docker logs <container-id>

# Note: Access through the URCap gateway, not directly
curl http://localhost/<vendor>/<urcap>/<container>/<ingress>/health
```

## 📋 Read-Only Optimizations

### Key Features

| Feature | Implementation | Why |
|---------|---------------|-----|
| **No PID file** | `pid /dev/null;` | Avoids write to `/run/nginx.pid` |
| **Pre-created dirs** | `RUN mkdir -p` in Dockerfile | Exist before read-only mode |
| **No entrypoint** | `ENTRYPOINT []` | Bypasses scripts that modify files |
| **Memory buffering** | `proxy_max_temp_file_size 0;` | No temp files created |
| **Stream logging** | `access_log /dev/stdout;` | Docker captures logs |

### Critical Settings in nginx.conf

```nginx
# Don't write PID file
pid /dev/null;

# Use pre-created directories
client_body_temp_path /var/cache/nginx/client_temp 1 2;
proxy_temp_path /var/cache/nginx/proxy_temp 1 2;

# Disable disk writes
proxy_max_temp_file_size 0;
client_body_in_file_only off;

# Log to Docker
access_log /dev/stdout;
error_log /dev/stderr;
```

## 🔍 How Proxying Works

### Request Flow

1. **Angular app** → `/<vendor>/<urcap>/<container>/<ingress>/proxy/some-path`
2. **URCap gateway** → Routes to container port 40404
3. **Nginx location /proxy/** → Matches request
4. **Rewrite rule** → Strips `/proxy/` prefix
5. **proxy_pass** → Forwards to external server
6. **Cookie rewrite** → Makes cookies first-party
7. **Response** → Returns to Angular app

### Cookie Rewriting (The Magic!)

```nginx
# Rewrites cookie domain from external to local
proxy_cookie_domain $proxy_host $host;

# Rewrites cookie path to include /proxy/
proxy_cookie_path / /proxy/;
```

**Example:**
- External server sets: `Set-Cookie: session=abc; Domain=external.com; Path=/`
- Nginx rewrites to: `Set-Cookie: session=abc; Domain=robot; Path=/proxy/`
- Browser treats as first-party cookie ✅

## 🐛 Troubleshooting

### Container won't start

**Check logs:**
```bash
docker logs <container-id>
```

**Common errors:**
- PID file errors → Check `pid /dev/null;` in nginx.conf
- Temp directory errors → Check directories created in Dockerfile
- Permission errors → Check `chown nginx:nginx` in Dockerfile

### External server unreachable

```bash
# Test from container
docker exec <container-id> wget -O- http://external-server

# Test from robot
curl -I http://external-server
```

### Configuration errors

```bash
# Validate nginx config
docker exec <container-id> nginx -t
```

## 📊 Performance Tuning

### Adjust Buffer Sizes

In `nginx.conf`:
```nginx
client_body_buffer_size 256k;    # Default: 128k
client_max_body_size 50m;        # Default: 10m
worker_connections 2048;         # Default: 1024
```

### Enable Caching (Optional)

For static content:
```nginx
proxy_cache_valid 200 1h;
proxy_cache_use_stale error timeout;
```

## 🔒 Security

### Recommendations

1. **Only proxy trusted servers** - Container has robot network access
2. **Use HTTPS for external** - `proxy_pass https://...`
3. **Validate certificates** - Add `proxy_ssl_verify on;`
4. **Monitor bandwidth** - All traffic flows through robot
5. **Keep updated** - Use latest `nginx:alpine`

### Optional Headers

Hide CSP if external server blocks iframes:
```nginx
proxy_hide_header X-Frame-Options;
proxy_hide_header Content-Security-Policy;
```

Add authentication:
```nginx
proxy_set_header Authorization "Bearer YOUR_TOKEN";
```

## 📚 Advanced Configuration

### Multiple External Servers

```nginx
location /proxy/grafana/ {
    rewrite ^/proxy/grafana/(.*)$ /$1 break;
    proxy_pass http://grafana:3000;
    # ... other settings
}

location /proxy/camera/ {
    rewrite ^/proxy/camera/(.*)$ /$1 break;
    proxy_pass http://camera:8080;
    # ... other settings
}
```

### WebSocket Support

Already configured:
```nginx
proxy_http_version 1.1;
proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection "upgrade";
```

### SSL/TLS for HTTPS

```nginx
location /proxy/ {
    proxy_pass https://secure-server.com;
    proxy_ssl_verify on;
    proxy_ssl_trusted_certificate /etc/ssl/certs/ca-certificates.crt;
}
```

## 📖 Resources

- **Nginx Proxy Module:** http://nginx.org/en/docs/http/ngx_http_proxy_module.html
- **Docker Read-Only:** https://docs.docker.com/engine/reference/run/#runtime-privilege-and-linux-capabilities
- **Cookie Handling:** http://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_cookie_domain

---

**Status:** ✅ Production-ready for read-only container environments

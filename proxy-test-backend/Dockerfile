FROM nginx:alpine

# Copy our custom nginx configuration into the container
COPY nginx.conf /etc/nginx/nginx.conf

# Create cache directories at build time with proper permissions
# Nginx checks for these at startup even though buffering is disabled
# Must be owned by nginx user (uid 101) BEFORE filesystem becomes read-only
RUN mkdir -p /var/cache/nginx/client_temp \
             /var/cache/nginx/proxy_temp \
             /var/cache/nginx/fastcgi_temp \
             /var/cache/nginx/uwsgi_temp \
             /var/cache/nginx/scgi_temp && \
    chown -R nginx:nginx /var/cache/nginx && \
    chmod -R 700 /var/cache/nginx

# Expose port 40404 (Nginx will listen on this port)
EXPOSE 40404

# Override the default entrypoint to avoid read-only filesystem issues
# The default entrypoint tries to modify files at runtime which fails in read-only mode
ENTRYPOINT []

# Run nginx directly (daemon off is set in nginx.conf)
CMD ["nginx"]
sudo certbot certonly --standalone \
  -d shondhane.com \
  -d www.shondhane.com \
  -d sellers.shondhane.com \
  -d admin.shondhane.com \
  --email support@efishop.com \
  --agree-tos \
  --non-interactive

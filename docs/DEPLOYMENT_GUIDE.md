# Deployment Guide: Online Harvesting Booking System

## Prerequisites
- **Server:** Ubuntu 22.04 LTS (AWS EC2, DigitalOcean Droplet, etc.)
- **Software:** Python 3.10+, Node.js 18+, Nginx, MySQL 8, Redis (optional for future enhancements).
- **Accounts:** Google Maps API Key, Razorpay Account.

## Backend Deployment (Django)
1. **Clone the repository:**
   `git clone <your-repo-url>`
   `cd Online Harvesting Booking System/backend`
   
2. **Setup Virtual Environment & Install Dependencies:**
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt (Make sure to freeze dependencies)
   pip install gunicorn
   ```

3. **Database Configuration:**
   - In MySQL, create the database: `CREATE DATABASE harvesting_system;`
   - Import the schema: `mysql -u root -p harvesting_system < ../database/schema.sql`
   - Update `settings.py` with the MySQL credentials and Razorpay keys.

4. **Migrations & Static Files:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   python manage.py collectstatic
   ```

5. **Gunicorn Setup:**
   Run Gunicorn on a local socket or port.
   `gunicorn --workers 3 --bind 127.0.0.1:8000 harvest_backend.wsgi:application`

## Frontend Deployment (React)
1. **Navigate & Install:**
   ```bash
   cd ../frontend
   npm install
   ```

2. **Configure Environment:**
   Update the `src/api/auth.js` `API_URL` to point to your domain name (e.g., `https://api.yourdomain.com/api/`).
   Update the Google Maps API key in `FarmerDashboard.jsx`.

3. **Build:**
   ```bash
   npm run build
   ```
   *The `dist/` folder will contain your production-ready frontend.*

## Nginx Reverse Proxy Configuration
Create an Nginx server block `/etc/nginx/sites-available/harvesting`:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend
    location / {
        root /path/to/project/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend
    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the site and restart Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/harvesting /etc/nginx/sites-enabled
sudo systemctl restart nginx
```

## Securing with SSL
Use Certbot to secure the domain:
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

Your system is now deployed in production!

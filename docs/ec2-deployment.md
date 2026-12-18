# CosmoTech — AWS EC2 Deployment & Maintenance Guide

## Architecture
`User Browser (HTTPS)` → `Nginx (Port 80/443)` → `React Static Build (frontend/dist)` + `FastAPI/Uvicorn (127.0.0.1:8000)` → `MongoDB Atlas`

---

## Step 1: Launch AWS EC2 (Ubuntu LTS)
1. Sign in to **AWS Console** → **EC2** → **Launch instance**.
2. **Name:** `cosmotech-server`
3. **OS:** **Ubuntu Server 24.04 LTS** (64-bit x86).
4. **Instance type:** `t3.small` (2 vCPU, 2 GB RAM) or `t3.micro` (check current AWS Free Tier eligibility—do not assume free usage).
5. **Key pair:** Create new key pair (`cosmotech-key.pem`, RSA, `.pem`), download to `Downloads`.
6. **Security Group:** Allow:
   - `SSH (22)` from **My IP**
   - `HTTP (80)` from **Anywhere (0.0.0.0/0)**
   - `HTTPS (443)` from **Anywhere (0.0.0.0/0)**
7. **Storage:** 20 GB `gp3` SSD. Click **Launch instance**.

---

## Step 2: Connect from Windows PowerShell
```powershell
cd $env:USERPROFILE\Downloads
icacls cosmotech-key.pem /inheritance:r
icacls cosmotech-key.pem /grant:r "$($env:USERNAME):(R)"
ssh -i .\cosmotech-key.pem ubuntu@<EC2_PUBLIC_IP>
```

---

## Step 3: Configure Ubuntu Server
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git python3 python3-pip python3-venv nginx nodejs npm
```

---

## Step 4: Deploy Backend & Frontend
```bash
cd /home/ubuntu
git clone https://github.com/<YOUR_USERNAME>/cosmotech.git
cd cosmotech/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
nano .env   # Set MONGODB_URI (Atlas), APP_ENV=production, ADMIN_API_KEY, GEMINI_API_KEY
```

Build frontend (uses same-origin `/api` behind Nginx):
```bash
cd /home/ubuntu/cosmotech/frontend
npm install
VITE_API_BASE_URL="" npm run build
```

Enable systemd & Nginx:
```bash
sudo cp /home/ubuntu/cosmotech/deploy/cosmotech-backend.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now cosmotech-backend
sudo cp /home/ubuntu/cosmotech/deploy/nginx.conf /etc/nginx/sites-available/cosmotech
sudo ln -sf /etc/nginx/sites-available/cosmotech /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl restart nginx
```

---

## Step 5: MongoDB Atlas & HTTPS
- In **MongoDB Atlas → Network Access**, add `<EC2_PUBLIC_IP>/32` (restricts DB access to your EC2 server).
- **Without a domain:** Test directly at `http://<EC2_PUBLIC_IP>`. (Let's Encrypt HTTPS requires a domain name, not a raw IP.)
- **With a domain:** Point an `A` record to `<EC2_PUBLIC_IP>`, then run:
  ```bash
  sudo apt install -y certbot python3-certbot-nginx
  sudo certbot --nginx -d yourdomain.com
  ```

---

## Step 6: Maintenance Commands
- **Pull updates & redeploy:**
  ```bash
  cd /home/ubuntu/cosmotech && git pull
  cd frontend && VITE_API_BASE_URL="" npm run build
  sudo systemctl restart cosmotech-backend
  sudo systemctl restart nginx
  ```
- **View backend logs:** `sudo journalctl -u cosmotech-backend -f`
- **Stop instance to save costs:** AWS Console → EC2 → Instance State → **Stop instance**.

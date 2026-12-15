# TaskMate Deployment Guide

Complete step-by-step deployment to production.

---

## 📋 Prerequisites

- Node.js 18+ installed
- Git installed
- GitHub account
- Render.com account (free)
- Expo account (free)
- TiDB Cloud account (free) ✅ Done

---

## 🗄️ Database (TiDB Cloud) ✅ COMPLETE

**Credentials configured in `server/.env`:**
```
DB_HOST=gateway01.ap-southeast-1.prod.aws.tidbcloud.com
DB_USER=41w9omFkjVoCjGQ.root
DB_PASSWORD=S0E8nBkqqBYdkwhS
DB_NAME=taskmate
DB_PORT=4000
DB_SSL=true
```

---

## 🔧 Step 1: Import Schema

```bash
cd TaskMate/server
node import-schema.js
```

**Verify:**
```bash
node test-connection.js
```

Should show 14 tables created.

---

## 🌐 Step 2: Deploy API to Render.com

### 1. Push to GitHub
```bash
cd TaskMate
git init
git add .
git commit -m "Initial commit: TaskMate with TiDB Cloud config"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/TaskMate.git
git push -u origin main
```

### 2. Create Render Web Service
1. Go to https://dashboard.render.com
2. **New** → **Web Service**
3. Connect your GitHub repo
4. Settings:
   - **Name**: `taskmate-api`
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free

### 3. Add Environment Variables in Render Dashboard
| Key | Value |
|-----|-------|
| `DB_HOST` | `gateway01.ap-southeast-1.prod.aws.tidbcloud.com` |
| `DB_USER` | `41w9omFkjVoCjGQ.root` |
| `DB_PASSWORD` | `S0E8nBkqqBYdkwhS` |
| `DB_NAME` | `taskmate` |
| `DB_PORT` | `4000` |
| `DB_SSL` | `true` |
| `JWT_SECRET` | `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6` |
| `JWT_EXPIRES_IN` | `7d` |
| `NODE_ENV` | `production` |
| `PORT` | `5000` |
| `CLIENT_URL` | `https://taskmate-web.vercel.app` |

### 4. Deploy
Click **Create Web Service** → Wait for deploy → Note your URL:
```
https://taskmate-api-xxxx.onrender.com
```

---

## 📱 Step 3: Update Mobile App Config

Edit `mobile/src/config/api.js`:
```javascript
const PROD_API_URL = 'https://YOUR_RENDER_URL.onrender.com/api';
```

---

## 🏗️ Step 4: Build APK

```bash
cd TaskMate/mobile

# 1. Install EAS CLI
npm install -g eas-cli

# 2. Login
eas login

# 3. Configure (first time)
eas build:configure

# 4. Build Preview APK (for testing)
eas build --platform android --profile preview

# 5. Build Production AAB (for Play Store)
eas build --platform android --profile production
```

**Download APK** from Expo dashboard or email link.

---

## 🌐 Step 5: Deploy Web App (Optional)

### Vercel (Recommended)
```bash
cd TaskMate/client
npm run build:electron  # or npm run build

# Push to GitHub, then import in Vercel
# Add env var: VITE_API_URL=https://YOUR_RENDER_URL.onrender.com/api
```

---

## 🖥️ Step 6: Build Desktop App (Optional)

```bash
cd TaskMate/desktop
npm install
npm run build
```

---

## ✅ Verification Checklist

- [ ] Schema imported (14 tables)
- [ ] API deployed on Render (health check: `GET /`)
- [ ] Mobile app config updated with Render URL
- [ ] APK builds successfully
- [ ] APK installs and works on device
- [ ] Web app deployed (optional)
- [ ] Desktop app builds (optional)

---

## 🔐 Security Notes

1. **Regenerate TiDB password** after setup:
   - TiDB Console → Cluster → Settings → Reset Password
   - Update Render env vars

2. **Generate new JWT_SECRET**:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. **Never commit `.env` files** - they're in `.gitignore`

---

## 🆘 Troubleshooting

| Issue | Solution |
|-------|----------|
| Render deploy fails | Check build logs, ensure `package.json` has correct scripts |
| API returns 500 | Check Render logs, verify DB env vars |
| Mobile can't connect | Verify `PROD_API_URL` in `mobile/src/config/api.js` |
| CORS errors | Update `CLIENT_URL` in Render env vars |
| SSL connection failed | Ensure `DB_SSL=true` and TiDB allows connections |

---

## 📞 Support

- Render Docs: https://render.com/docs
- Expo/EAS Docs: https://docs.expo.dev
- TiDB Cloud Docs: https://docs.pingcap.com/tidbcloud
# Render Deployment Guide for CBOneV5 Backend

## Prerequisites
- A [Render account](https://render.com/) (free tier available)
- Your `data.xlsx` file ready for upload

## Deployment Steps

### 1. Create a New Web Service on Render

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository or use **"Public Git repository"** with this repo URL

### 2. Configure the Service

| Setting | Value |
|---------|-------|
| **Name** | `cbone-v5-api` (or your preferred name) |
| **Runtime** | `Python 3` |
| **Build Command** | `pip install -r backend/requirements.txt` |
| **Start Command** | `cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT` |
| **Plan** | Free (or Starter for persistent disk) |

### 3. Add Environment Variables

In the **Environment** section, add:

| Key | Value |
|-----|-------|
| `PYTHON_VERSION` | `3.11.0` |
| `DATA_DIR` | `/data` |
| `LOGIN_PASSWORD` | `DCHInv2026` (or your custom password) |
| `ADMIN_PASSWORD` | `Jango#875` (or your custom admin password) |

### 4. Add Persistent Disk (Required for File Upload)

> **Note**: Persistent disk requires a **paid plan** (Starter at $7/month). On the free tier, uploaded files will be lost on every deploy/restart.

1. Go to your service's **"Disks"** tab
2. Click **"Add Disk"**
3. Configure:
   - **Name**: `data-disk`
   - **Mount Path**: `/data`
   - **Size**: `1 GB`

### 5. Upload Initial `data.xlsx`

After deployment, you have two options:

#### Option A: Use the Upload API (Recommended)
1. Open your Flutter app
2. Use the admin upload feature to upload `data.xlsx`

#### Option B: Manual Upload via Render Shell
1. Go to your service's **"Shell"** tab
2. Run:
   ```bash
   cd /data
   # Upload your file using the web interface or curl
   ```

### 6. Test the Deployment

Once deployed, your API will be available at:
```
https://cbone-v5-api.onrender.com
```

Test endpoints:
- **Health Check**: `GET https://cbone-v5-api.onrender.com/`
- **API Docs**: `https://cbone-v5-api.onrender.com/docs`
- **Filters**: `GET https://cbone-v5-api.onrender.com/api/filters`
- **Inventory**: `GET https://cbone-v5-api.onrender.com/api/inventory`

## Important Notes

### Free Tier Limitations
- **Spin-down after 15 minutes of inactivity**: First request after sleep takes 30-60 seconds
- **No persistent disk**: Uploaded files are lost on restart
- **750 hours/month**: Sufficient for development/testing

### Paid Tier Benefits (Starter $7/month)
- **No spin-down**: Always responsive
- **Persistent disk**: Uploaded files are preserved
- **Better performance**: More CPU and memory

## Troubleshooting

### Issue: "File not found at /data/data.xlsx"
**Solution**: Upload the initial `data.xlsx` file using the admin upload feature in the app.

### Issue: "Service unavailable" or slow first request
**Solution**: This is normal on the free tier. The service spins down after inactivity. Wait 30-60 seconds for it to wake up.

### Issue: Uploaded file disappears after restart
**Solution**: You're on the free tier without persistent disk. Upgrade to Starter plan and add a disk.

## Updating the Backend

To deploy updates:
1. Push changes to your GitHub repository
2. Render will automatically detect and redeploy
3. Or manually trigger a deploy from the Render dashboard

## Security Recommendations

1. **Change default passwords**: Update `LOGIN_PASSWORD` and `ADMIN_PASSWORD` environment variables
2. **Use HTTPS**: Render provides free SSL certificates automatically
3. **Restrict CORS**: Update `allow_origins` in [`main.py`](main.py:10) to only allow your Flutter app's domain (if deploying web version)

## API Base URL for Flutter App

After deployment, update your Flutter app's [`api_config.dart`](../../flutter_frontend/lib/config/api_config.dart) with:

```dart
static const String baseUrl = 'https://cbone-v5-api.onrender.com';
```

Replace `cbone-v5-api` with your actual Render service name.

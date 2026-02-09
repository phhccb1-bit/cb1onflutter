from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import os
import shutil

app = FastAPI()

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration for Render deployment
DATA_DIR = os.environ.get('DATA_DIR', os.path.dirname(os.path.abspath(__file__)))
FILE_PATH = os.path.join(DATA_DIR, 'data.xlsx')

# Authentication credentials (in production, use environment variables or database)
LOGIN_PASSWORD = os.environ.get('LOGIN_PASSWORD', 'DCHInv2026')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'Jango#875')

# Pydantic models for request validation
class LoginRequest(BaseModel):
    password: str

class AdminAuthRequest(BaseModel):
    password: str

global_df = pd.DataFrame()

def sanitize_column_names(df):
    """Automatically fixes mismatched column names (Spaces vs Underscores)"""
    df.columns = df.columns.str.strip()
    
    column_mappings = {
        'Session': 'Session_Division',   
        'Location': 'Location_Name',     
        'Hardware': 'Hardware_Item',     
        'Required': 'Required_Qty',      
        'Distributed': 'Distributed_Qty',
        'Balance': 'Balance_Qty',
        'Total_Courts': 'Total_Courts',
        'Courts_Count': 'Courts_Count',
        'Family': 'Family_Courts',
        'TJOs': 'TJOs'
    }

    new_columns = {}
    for col in df.columns:
        for keyword, standard_name in column_mappings.items():
            if standard_name not in df.columns and keyword.lower() in col.lower():
                print(f"[AUTO-FIX] Renaming column '{col}' -> '{standard_name}'")
                new_columns[col] = standard_name
                break
    
    if new_columns:
        df = df.rename(columns=new_columns)
    
    return df

def load_data():
    global global_df
    print("\n" + "="*50)
    print("[INFO] STARTING SMART DATA LOADER...")
    
    if not os.path.exists(FILE_PATH):
        print(f"[ERROR] File not found at {FILE_PATH}")
        global_df = pd.DataFrame()
        return

    try:
        xl = pd.ExcelFile(FILE_PATH)
        # Prioritize the 'Tooli' sheet if it exists
        sheet = 'Tooli' if 'Tooli' in xl.sheet_names else xl.sheet_names[0]
        print(f"[INFO] Reading Sheet: '{sheet}'")
        
        df = pd.read_excel(FILE_PATH, sheet_name=sheet)
        df = sanitize_column_names(df)
        
        # Force Data Types for strings
        required_cols = ['State', 'Session_Division', 'Location_Name', 'Hardware_Item']
        for c in required_cols:
            if c not in df.columns:
                print(f"[WARNING] Missing column '{c}'. Creating it empty.")
                df[c] = "Unknown"
            else:
                df[c] = df[c].astype(str).str.strip()

        # Force Data Types for numbers
        num_cols = ['Required_Qty', 'Distributed_Qty', 'Balance_Qty', 'Total_Courts', 'Courts_Count', 'Family_Courts', 'TJOs']
        for c in num_cols:
            if c in df.columns:
                df[c] = pd.to_numeric(df[c], errors='coerce').fillna(0)
            else:
                df[c] = 0

        df = df.fillna("")
        global_df = df
        print(f"[SUCCESS] Loaded {len(global_df)} rows.")
    except Exception as e:
        print(f"[ERROR] CRITICAL LOAD ERROR: {e}")

# Initial load on startup
load_data()

# --- API ROUTES ---

@app.post("/api/verify-password")
def verify_login_password(request: LoginRequest):
    """Verify the main login password"""
    if request.password == LOGIN_PASSWORD:
        return {"success": True, "message": "Authentication successful"}
    else:
        raise HTTPException(status_code=401, detail="Incorrect password")

@app.post("/api/verify-admin")
def verify_admin_password(request: AdminAuthRequest):
    """Verify the admin password for file upload"""
    if request.password == ADMIN_PASSWORD:
        return {"success": True, "message": "Admin authentication successful"}
    else:
        raise HTTPException(status_code=401, detail="Incorrect admin password")

@app.post("/api/upload")
async def replace_data_file(file: UploadFile = File(...)):
    """Receives a new Excel file, overwrites the old one, and reloads memory."""
    if not file.filename.endswith(('.xlsx', '.xls')):
        raise HTTPException(status_code=400, detail="Invalid file format. Please upload an Excel file.")

    try:
        # Overwrite the existing data.xlsx
        with open(FILE_PATH, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Trigger a reload of the dataframe so the changes reflect immediately
        load_data()
        
        return {"message": "Data file replaced and reloaded successfully"}
    except Exception as e:
        print(f"[ERROR] UPLOAD ERROR: {e}")
        raise HTTPException(status_code=500, detail="Failed to replace data file.")

@app.get("/api/filters")
def get_filters(state: str = "All States", session_division: str = "All Divisions"):
    if global_df.empty: return {"states": [], "session_divisions": [], "locations": []}
    
    states = ['All States'] + sorted(global_df['State'].unique().tolist())
    
    subset = global_df
    if state != "All States":
        subset = subset[subset['State'] == state]

    sessions = []
    if 'Session_Division' in subset.columns:
        sessions = sorted(subset['Session_Division'].unique().tolist())
    sessions.insert(0, "All Divisions")

    if session_division != "All Divisions":
        subset = subset[subset['Session_Division'] == session_division]

    locations = sorted(subset['Location_Name'].unique().tolist())
    locations.insert(0, "ALL_LOCATIONS") 
    
    return {"states": states, "session_divisions": sessions, "locations": locations}

@app.get("/api/inventory")
def get_inventory(state: str = "All States", session_division: str = "All Divisions", location: str = "ALL_LOCATIONS"):
    if global_df.empty: return []
    
    filtered = global_df.copy()

    if state != "All States":
        filtered = filtered[filtered['State'] == state]
    
    if session_division != "All Divisions" and 'Session_Division' in filtered.columns:
        filtered = filtered[filtered['Session_Division'] == session_division]

    keywords = ["ALL_LOCATIONS", "SUMMARY", "OVERVIEW", "ALL_DATA"]
    is_summary = any(k in location.upper() for k in keywords)
    
    if not is_summary:
        filtered = filtered[filtered['Location_Name'] == location]
    
    return filtered.to_dict(orient="records")
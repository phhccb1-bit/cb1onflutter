from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import os

app = FastAPI()

# 1. Allow all connections
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. Setup Data Path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FILE_PATH = os.path.join(BASE_DIR, 'data.xlsx')

global_df = pd.DataFrame()

# 3. Data Loader
def load_data():
    global global_df
    print("\n" + "="*40)
    print("🔄 SERVER RESTARTING & LOADING DATA...")
    
    if not os.path.exists(FILE_PATH):
        print(f"❌ ERROR: File not found at {FILE_PATH}")
        return

    try:
        xl = pd.ExcelFile(FILE_PATH)
        sheet = 'Tooli' if 'Tooli' in xl.sheet_names else xl.sheet_names[0]
        print(f"📄 Reading Sheet: '{sheet}'")
        
        df = pd.read_excel(FILE_PATH, sheet_name=sheet)
        
        # --- CLEANING ---
        df.columns = df.columns.str.strip()
        
        # 1. Convert specific text columns to strings
        text_cols = ['State', 'Location_Name', 'Hardware_Item', 'Status', 'Remarks']
        for c in text_cols:
            if c in df.columns: df[c] = df[c].astype(str).str.strip()
            
        # 2. Convert numbers (Force 0 for errors/empties)
        num_cols = ['Required_Qty', 'Distributed_Qty', 'Balance_Qty', 'Total_Courts', 'Courts_Count', 'Family_Courts', 'TJOs']
        for c in num_cols:
            if c in df.columns: df[c] = pd.to_numeric(df[c], errors='coerce').fillna(0)
            
        # 3. THE FIX: Replace any remaining NaNs (like in Remarks) with empty string
        df = df.fillna("")
        
        global_df = df
        print(f"✅ SUCCESS: Loaded {len(global_df)} rows.")
        print("="*40 + "\n")

    except Exception as e:
        print(f"❌ CRITICAL LOAD ERROR: {e}")

# Load immediately
load_data()

# 4. API Routes
@app.get("/api/filters")
def get_filters(state: str = "All States"):
    if global_df.empty: return {"states": [], "locations": []}
    
    states = ['All States'] + sorted(global_df['State'].unique().tolist())
    
    subset = global_df
    if state != "All States":
        subset = global_df[global_df['State'] == state]
        
    locations = sorted(subset['Location_Name'].unique().tolist())
    locations.insert(0, "ALL_LOCATIONS") 
    
    return {"states": states, "locations": locations}

@app.get("/api/inventory")
def get_inventory(state: str = "All States", location: str = "ALL_LOCATIONS"):
    if global_df.empty: return []
    
    filtered = global_df.copy()

    # 1. State Filter
    if state != "All States":
        filtered = filtered[filtered['State'] == state]
        
    # 2. Location Filter
    # Check for "ALL_LOCATIONS" or any variation of "Summary"
    keywords = ["ALL_LOCATIONS", "SUMMARY", "OVERVIEW", "ALL_DATA", "📊"]
    is_summary = any(k in location.upper() for k in keywords)
    
    if not is_summary:
        filtered = filtered[filtered['Location_Name'] == location]
    
    return filtered.to_dict(orient="records")
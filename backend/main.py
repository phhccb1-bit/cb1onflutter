from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FILE_PATH = os.path.join(BASE_DIR, 'data.xlsx')

global_df = pd.DataFrame()

def sanitize_column_names(df):
    """Automatically fixes mismatched column names (Spaces vs Underscores)"""
    # 1. Strip spaces from all column names
    df.columns = df.columns.str.strip()
    
    # 2. Define the Mapping of { "Variations" : "Standard_Name" }
    # We look for partial matches to be safe
    column_mappings = {
        'Session': 'Session_Division',   # Matches 'Session Division', 'Sessions Division'
        'Location': 'Location_Name',     # Matches 'Location Name', 'Location'
        'Hardware': 'Hardware_Item',     # Matches 'Hardware Item'
        'Required': 'Required_Qty',      # Matches 'Required Qty', 'Required_Qty'
        'Distributed': 'Distributed_Qty',
        'Balance': 'Balance_Qty',
        'Total_Courts': 'Total_Courts',
        'Courts_Count': 'Courts_Count',
        'Family': 'Family_Courts',
        'TJOs': 'TJOs'
    }

    # 3. Apply Renaming
    new_columns = {}
    for col in df.columns:
        for keyword, standard_name in column_mappings.items():
            # If the standard name is NOT already present, and keyword is in column...
            if standard_name not in df.columns and keyword.lower() in col.lower():
                print(f"🔧 Auto-Fix: Renaming column '{col}' -> '{standard_name}'")
                new_columns[col] = standard_name
                break # Stop checking this column
    
    if new_columns:
        df = df.rename(columns=new_columns)
    
    return df

def load_data():
    global global_df
    print("\n" + "="*50)
    print("🔄 STARTING SMART DATA LOADER...")
    
    if not os.path.exists(FILE_PATH):
        print(f"❌ ERROR: File not found at {FILE_PATH}")
        return

    try:
        xl = pd.ExcelFile(FILE_PATH)
        sheet = 'Tooli' if 'Tooli' in xl.sheet_names else xl.sheet_names[0]
        print(f"📄 Reading Sheet: '{sheet}'")
        
        df = pd.read_excel(FILE_PATH, sheet_name=sheet)
        
        # --- AUTO FIX COLUMNS ---
        df = sanitize_column_names(df)
        
        # --- FORCE DATA TYPES ---
        # Ensure we have the critical columns even if empty
        required_cols = ['State', 'Session_Division', 'Location_Name', 'Hardware_Item']
        for c in required_cols:
            if c not in df.columns:
                print(f"⚠️ Warning: Missing column '{c}'. Creating it empty.")
                df[c] = "Unknown"
            else:
                df[c] = df[c].astype(str).str.strip()

        # Numeric Columns
        num_cols = ['Required_Qty', 'Distributed_Qty', 'Balance_Qty', 'Total_Courts', 'Courts_Count', 'Family_Courts', 'TJOs']
        for c in num_cols:
            if c in df.columns:
                df[c] = pd.to_numeric(df[c], errors='coerce').fillna(0)
            else:
                df[c] = 0

        # Fix NaNs in remaining text columns (like Remarks)
        df = df.fillna("")
        
        global_df = df
        print(f"✅ SUCCESS: Loaded {len(global_df)} rows.")
        print(f"   Columns: {list(global_df.columns)}")

    except Exception as e:
        print(f"❌ CRITICAL LOAD ERROR: {e}")

load_data()

# --- API ROUTES ---

@app.get("/api/filters")
def get_filters(state: str = "All States", session_division: str = "All Divisions"):
    if global_df.empty: return {"states": [], "session_divisions": [], "locations": []}
    
    # 1. States
    states = ['All States'] + sorted(global_df['State'].unique().tolist())
    
    subset = global_df
    if state != "All States":
        subset = subset[subset['State'] == state]

    # 2. Session Divisions (Safe Check)
    sessions = []
    if 'Session_Division' in subset.columns:
        sessions = sorted(subset['Session_Division'].unique().tolist())
    sessions.insert(0, "All Divisions")

    # Filter for Locations
    if session_division != "All Divisions":
        subset = subset[subset['Session_Division'] == session_division]

    # 3. Locations
    locations = sorted(subset['Location_Name'].unique().tolist())
    locations.insert(0, "ALL_LOCATIONS") 
    
    return {"states": states, "session_divisions": sessions, "locations": locations}

@app.get("/api/inventory")
def get_inventory(state: str = "All States", session_division: str = "All Divisions", location: str = "ALL_LOCATIONS"):
    print(f"🔍 REQUEST: State='{state}', Div='{session_division}', Loc='{location}'")
    
    if global_df.empty: return []
    
    filtered = global_df.copy()

    # 1. State
    if state != "All States":
        filtered = filtered[filtered['State'] == state]
    
    # 2. Session Division (Only if column exists)
    if session_division != "All Divisions" and 'Session_Division' in filtered.columns:
        filtered = filtered[filtered['Session_Division'] == session_division]

    # 3. Location
    keywords = ["ALL_LOCATIONS", "SUMMARY", "OVERVIEW", "ALL_DATA", "📊"]
    is_summary = any(k in location.upper() for k in keywords)
    
    if not is_summary:
        filtered = filtered[filtered['Location_Name'] == location]
    
    print(f"   ✅ Returning {len(filtered)} rows")
    return filtered.to_dict(orient="records")
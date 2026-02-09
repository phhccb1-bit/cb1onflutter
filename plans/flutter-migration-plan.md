# Flutter Migration Plan — CBOneV5 Court Inventory App

## 1. Current Architecture Analysis

### Current Stack
| Layer | Technology | Files |
|-------|-----------|-------|
| Frontend | React 19 + Vite + Tailwind CSS + Capacitor | 10 JSX components |
| Backend | Python FastAPI + Pandas + openpyxl | `backend/main.py` |
| APK Wrapper | Capacitor Android | `frontend/android/` |
| Data Source | Excel file `data.xlsx` | Loaded into Pandas DataFrame |

### Current Features
- **Login screen** with hardcoded password `DCHInv2026`
- **Cascading filters**: State → Session/Division → Location
- **4 metric cards**: Total Courts, Regular Courts, Family Courts, TJOs
- **Hardware summary cards**: 8 hardware types with distributed/required/balance
- **Admin-protected file upload** with password `Jango#875`
- **CSV download** of filtered data
- **Dark mode** toggle with localStorage persistence
- **Neumorphic UI** design with MagicCard hover gradients

### Current Issues Identified
1. **Hardcoded passwords** in frontend JavaScript — visible in source code
2. **Hardcoded API URL** `http://127.0.0.1:8000` — won't work on mobile
3. **Unused components**: [`InventoryTable`](frontend/src/components/InventoryTable.jsx), [`StatCard`](frontend/src/components/StatCard.jsx), [`SmartSearchBar`](frontend/src/components/SmartSearchBar.jsx), [`CourtDetailsCard`](frontend/src/components/CourtDetailsCard.jsx), [`FilterSection`](frontend/src/components/FilterSection.jsx) are imported nowhere
4. **No routing** — single page app with everything in [`Dashboard.jsx`](frontend/src/pages/Dashboard.jsx:12)
5. **`App.css`** contains default Vite boilerplate — unused
6. **`framer-motion`** dependency is heavy for a mobile APK

---

## 2. Target Architecture

### Why Flutter for APK?
- **Compiled to native ARM code** — faster than WebView-based Capacitor
- **Rich widget library** — Material Design 3 out of the box
- **Single codebase** — can also target iOS, web, desktop later
- **Hot reload** — faster development cycle
- **Smaller APK size** — typically 10-20MB vs 30-50MB for Capacitor
- **No WebView overhead** — direct rendering via Skia engine

### Architecture Diagram

```mermaid
graph TB
    subgraph Flutter APK
        A[Login Screen] --> B[Dashboard Screen]
        B --> C[Filter Bar Widget]
        B --> D[Metrics Grid Widget]
        B --> E[Hardware Cards Grid Widget]
        B --> F[App Bar with Actions]
        F --> G[Upload Dialog]
        F --> H[CSV Export]
        F --> I[Theme Toggle]
    end

    subgraph API Layer
        J[ApiService - Dio HTTP Client]
        K[Config - Environment URLs]
    end

    subgraph Render Cloud
        L[FastAPI Backend]
        M[data.xlsx on Render Disk]
    end

    B --> J
    J --> K
    J --> L
    L --> M
```

### Data Flow

```mermaid
sequenceDiagram
    participant User
    participant Flutter App
    participant Render Backend

    User->>Flutter App: Enter password
    Flutter App->>Flutter App: Validate locally
    User->>Flutter App: Select State filter
    Flutter App->>Render Backend: GET /api/filters?state=X
    Render Backend-->>Flutter App: divisions and locations list
    User->>Flutter App: Select Location
    Flutter App->>Render Backend: GET /api/inventory?state=X&division=Y&location=Z
    Render Backend-->>Flutter App: inventory records JSON
    Flutter App->>Flutter App: Calculate metrics and render cards
```

---

## 3. Flutter Project Structure

```
flutter_frontend/
├── android/                          # Auto-generated Android project
├── lib/
│   ├── main.dart                     # App entry point, theme setup
│   ├── config/
│   │   └── api_config.dart           # Base URL configuration for Render
│   ├── models/
│   │   ├── filter_data.dart          # States, divisions, locations model
│   │   └── inventory_item.dart       # Hardware inventory data model
│   ├── services/
│   │   └── api_service.dart          # Dio-based HTTP client for all API calls
│   ├── providers/
│   │   ├── auth_provider.dart        # Login state management
│   │   ├── filter_provider.dart      # Filter selection state
│   │   ├── inventory_provider.dart   # Inventory data + computed metrics
│   │   └── theme_provider.dart       # Dark/light mode state
│   ├── screens/
│   │   ├── login_screen.dart         # Password entry screen
│   │   └── dashboard_screen.dart     # Main dashboard layout
│   ├── widgets/
│   │   ├── filter_bar.dart           # Dropdown filters row
│   │   ├── metric_card.dart          # Single metric display card
│   │   ├── metrics_grid.dart         # Grid of 4 metric cards
│   │   ├── hardware_card.dart        # Single hardware item card
│   │   ├── hardware_grid.dart        # Grid of hardware cards
│   │   ├── upload_dialog.dart        # Admin auth + file picker dialog
│   │   └── searchable_dropdown.dart  # Custom dropdown with search
│   └── theme/
│       └── app_theme.dart            # Neumorphic-inspired theme definition
├── pubspec.yaml                      # Dependencies
└── assets/                           # Icons, images
```

---

## 4. Backend Changes for Render Deployment

### Current Backend Issues for Cloud Deployment
1. **File storage**: `data.xlsx` is stored locally — Render's free tier has ephemeral filesystem
2. **No `Procfile`** or `render.yaml` for deployment
3. **CORS** is already set to `*` — good for mobile

### Required Backend Changes

| Change | File | Description |
|--------|------|-------------|
| Add Procfile | `backend/Procfile` | `web: uvicorn main:app --host 0.0.0.0 --port $PORT` |
| Add render.yaml | `render.yaml` | Service definition for Render |
| Environment variable for port | `backend/main.py` | Use `os.environ.get PORT` |
| Persistent storage | `backend/main.py` | Use Render Disk or switch to cloud storage for `data.xlsx` |
| Remove emoji prints | `backend/main.py` | Some cloud loggers don't handle emoji well |

### Render Deployment Config

```yaml
# render.yaml
services:
  - type: web
    name: cbone-v5-api
    runtime: python
    buildCommand: pip install -r requirements.txt
    startCommand: uvicorn main:app --host 0.0.0.0 --port $PORT
    envVars:
      - key: PYTHON_VERSION
        value: 3.11.0
    disk:
      name: data-disk
      mountPath: /data
      sizeGB: 1
```

> **Note**: Render Disk requires a **paid plan** starting at $7/month. On the free tier, uploaded files will be lost on every deploy/restart. Alternative: use a cloud database or S3-compatible storage.

---

## 5. Flutter Dependencies

```yaml
# pubspec.yaml key dependencies
dependencies:
  flutter:
    sdk: flutter
  dio: ^5.4.0                    # HTTP client - replaces axios
  provider: ^6.1.0               # State management - replaces React useState/useEffect
  file_picker: ^8.0.0            # Native file picker for upload
  csv: ^6.0.0                    # CSV generation for export
  path_provider: ^2.1.0          # Access device directories for saving files
  share_plus: ^9.0.0             # Share/save exported CSV
  shared_preferences: ^2.2.0     # Persist theme preference - replaces localStorage
  flutter_animate: ^4.5.0        # Animations - lighter than framer-motion
  google_fonts: ^6.2.0           # Inter font family
```

---

## 6. Component Migration Mapping

| React Component | Flutter Widget | Notes |
|----------------|---------------|-------|
| [`Dashboard.jsx`](frontend/src/pages/Dashboard.jsx:12) | `dashboard_screen.dart` | Split into screen + multiple widgets |
| [`MetricCard`](frontend/src/pages/Dashboard.jsx:317) inline component | `metric_card.dart` | Standalone widget with icon + value + title |
| [`NeuCard.jsx`](frontend/src/components/NeuCard.jsx:5) | `hardware_card.dart` | Neumorphic card with hardware data |
| [`MagicCard.jsx`](frontend/src/components/MagicCard.jsx:4) | `neumorphic_container.dart` | Custom Container with BoxShadow for neumorphic effect |
| [`SearchableSelect.jsx`](frontend/src/components/SearchableSelect.jsx:4) | `searchable_dropdown.dart` | Flutter DropdownButton or searchable dropdown package |
| [`HyperText.jsx`](frontend/src/components/HyperText.jsx:6) | Not migrated | Decorative animation, not essential for mobile |
| [`FilterSection.jsx`](frontend/src/components/FilterSection.jsx:4) | `filter_bar.dart` | Row of dropdown filters |
| [`InventoryTable.jsx`](frontend/src/components/InventoryTable.jsx:3) | Not migrated | Currently unused in React app |
| [`StatCard.jsx`](frontend/src/components/StatCard.jsx:3) | Not migrated | Currently unused, replaced by MetricCard |
| [`SmartSearchBar.jsx`](frontend/src/components/SmartSearchBar.jsx:5) | Not migrated | Calls non-existent `/api/ask` endpoint |
| [`CourtDetailsCard.jsx`](frontend/src/components/CourtDetailsCard.jsx:4) | Not migrated | Currently unused |
| Dark mode toggle | `theme_provider.dart` | Using Flutter ThemeData with Provider |
| CSV download | `csv_export_service.dart` | Using csv + path_provider + share_plus |

---

## 7. Neumorphic Theme in Flutter

The current React app uses a distinctive neumorphic design. Here's how to replicate it in Flutter:

```dart
// Neumorphic light theme shadows
BoxDecoration neuFlat = BoxDecoration(
  color: Color(0xFFEEF0F4),
  borderRadius: BorderRadius.circular(24),
  boxShadow: [
    BoxShadow(color: Color(0xFFD1D9E6), offset: Offset(6, 6), blurRadius: 12),
    BoxShadow(color: Color(0xFFFFFFFF), offset: Offset(-6, -6), blurRadius: 12),
  ],
);

// Neumorphic dark theme shadows
BoxDecoration neuFlatDark = BoxDecoration(
  color: Color(0xFF1A1F2C),
  borderRadius: BorderRadius.circular(24),
  boxShadow: [
    BoxShadow(color: Color(0xFF12161F), offset: Offset(6, 6), blurRadius: 12),
    BoxShadow(color: Color(0xFF222839), offset: Offset(-6, -6), blurRadius: 12),
  ],
);
```

---

## 8. Security Improvements

| Current Issue | Flutter Solution |
|--------------|-----------------|
| Login password `DCHInv2026` hardcoded in JS source | Move authentication to backend API endpoint; or use `flutter_dotenv` for obfuscation |
| Admin password `Jango#875` visible in JS source | Create a backend `/api/verify-admin` endpoint that validates the password server-side |
| No token/session management | Implement simple token-based auth on backend |

---

## 9. Step-by-Step Execution Plan

### Phase 1: Backend Preparation for Render
- [ ] Add `Procfile` to `backend/`
- [ ] Add `render.yaml` to project root
- [ ] Update [`main.py`](backend/main.py:1) to use environment variable for PORT
- [ ] Update `FILE_PATH` to use Render Disk mount path `/data/data.xlsx`
- [ ] Add `/api/verify-password` endpoint for login validation
- [ ] Add `/api/verify-admin` endpoint for upload authorization
- [ ] Test backend locally with new configuration
- [ ] Deploy to Render and verify all endpoints work

### Phase 2: Flutter Project Setup
- [ ] Install Flutter SDK if not already installed
- [ ] Create new Flutter project in `flutter_frontend/` directory
- [ ] Configure `pubspec.yaml` with all dependencies
- [ ] Set up folder structure as defined in Section 3
- [ ] Configure Android `build.gradle` with app ID `GTR.CB1`, min SDK 24
- [ ] Set up app icons and splash screen

### Phase 3: Core UI Implementation
- [ ] Create `app_theme.dart` with neumorphic light/dark themes
- [ ] Create `login_screen.dart` with password input and lock icon
- [ ] Create `dashboard_screen.dart` as main scaffold
- [ ] Create `filter_bar.dart` with 3 cascading dropdowns
- [ ] Create `metric_card.dart` with icon, value, and title
- [ ] Create `metrics_grid.dart` displaying 4 metric cards
- [ ] Create `hardware_card.dart` replicating NeuCard design
- [ ] Create `hardware_grid.dart` displaying all hardware items

### Phase 4: API Integration
- [ ] Create `api_config.dart` with Render base URL
- [ ] Create `filter_data.dart` and `inventory_item.dart` models
- [ ] Create `api_service.dart` with Dio client for all endpoints
- [ ] Create `auth_provider.dart` for login state
- [ ] Create `filter_provider.dart` for cascading filter logic
- [ ] Create `inventory_provider.dart` for data fetching and metric calculations
- [ ] Wire up providers to UI widgets

### Phase 5: Advanced Features
- [ ] Create `theme_provider.dart` with SharedPreferences persistence
- [ ] Create `upload_dialog.dart` with admin auth + file_picker
- [ ] Implement CSV export using csv package + share_plus
- [ ] Add responsive layout for tablet vs phone
- [ ] Add pull-to-refresh on dashboard
- [ ] Add loading skeletons/shimmer effects
- [ ] Add error handling and retry logic for network failures

### Phase 6: Build and Test APK
- [ ] Run `flutter build apk --release`
- [ ] Test on physical Android device
- [ ] Test all features: login, filters, metrics, upload, download, dark mode
- [ ] Optimize APK size with `--split-per-abi`
- [ ] Generate signed APK for distribution

---

## 10. Files to Keep vs Remove

| Action | Path | Reason |
|--------|------|--------|
| **KEEP** | `backend/` | Backend stays, gets deployed to Render |
| **KEEP** | `CBOneV5.bat` | Update to launch backend + Flutter dev server |
| **NEW** | `flutter_frontend/` | New Flutter project directory |
| **ARCHIVE** | `frontend/` | Keep as reference during migration, remove after |
| **NEW** | `render.yaml` | Render deployment configuration |
| **NEW** | `backend/Procfile` | Render process file |

---

## 11. Risk Assessment

| Risk | Mitigation |
|------|-----------|
| Render free tier has ephemeral storage | Use Render Disk on paid plan, or migrate to cloud DB |
| Render free tier spins down after inactivity | First request after sleep takes 30-60s; add loading indicator |
| Flutter learning curve | Dart syntax is similar to JavaScript; widget tree is similar to JSX |
| Neumorphic design is harder in Flutter | Use custom BoxDecoration; create reusable NeuContainer widget |
| Large Excel files may be slow on free Render | Consider pagination on the API or caching |

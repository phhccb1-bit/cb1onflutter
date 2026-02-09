import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../models/filter_data.dart';

/// Provider for managing filter state and cascading logic
class FilterProvider with ChangeNotifier {
  final ApiService _apiService;
  
  FilterData _filterData = FilterData.empty();
  String _selectedState = 'All States';
  String _selectedSession = 'All Divisions';
  String _selectedLocation = 'ALL_LOCATIONS';
  bool _isLoading = false;

  FilterData get filterData => _filterData;
  String get selectedState => _selectedState;
  String get selectedSession => _selectedSession;
  String get selectedLocation => _selectedLocation;
  bool get isLoading => _isLoading;

  FilterProvider(this._apiService);

  /// Initialize filters on app start
  Future<void> initialize() async {
    await fetchFilters();
  }

  /// Fetch filter options from API
  Future<void> fetchFilters() async {
    _isLoading = true;
    notifyListeners();

    try {
      _filterData = await _apiService.getFilters(
        state: _selectedState,
        sessionDivision: _selectedSession,
      );
    } catch (e) {
      print('[FilterProvider] Error fetching filters: $e');
      _filterData = FilterData.empty();
    }

    _isLoading = false;
    notifyListeners();
  }

  /// Update selected state and cascade to divisions/locations
  Future<void> setSelectedState(String state) async {
    if (_selectedState == state) return;
    
    _selectedState = state;
    _selectedSession = 'All Divisions';
    _selectedLocation = 'ALL_LOCATIONS';
    
    await fetchFilters();
  }

  /// Update selected session/division and cascade to locations
  Future<void> setSelectedSession(String session) async {
    if (_selectedSession == session) return;
    
    _selectedSession = session;
    _selectedLocation = 'ALL_LOCATIONS';
    
    await fetchFilters();
  }

  /// Update selected location
  void setSelectedLocation(String location) {
    if (_selectedLocation == location) return;
    _selectedLocation = location;
    notifyListeners();
  }

  /// Reset all filters to default
  Future<void> resetFilters() async {
    _selectedState = 'All States';
    _selectedSession = 'All Divisions';
    _selectedLocation = 'ALL_LOCATIONS';
    await fetchFilters();
  }
}

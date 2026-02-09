import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../models/inventory_item.dart';

/// Provider for managing inventory data and computed metrics
class InventoryProvider with ChangeNotifier {
  final ApiService _apiService;
  
  List<InventoryItem> _inventoryData = [];
  bool _isLoading = false;
  String? _errorMessage;

  List<InventoryItem> get inventoryData => _inventoryData;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;

  InventoryProvider(this._apiService);

  /// Fetch inventory data based on filters
  Future<void> fetchInventory({
    String state = 'All States',
    String sessionDivision = 'All Divisions',
    String location = 'ALL_LOCATIONS',
  }) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      _inventoryData = await _apiService.getInventory(
        state: state,
        sessionDivision: sessionDivision,
        location: location,
      );
    } catch (e) {
      _errorMessage = 'Failed to load inventory data';
      print('[InventoryProvider] Error: $e');
    }

    _isLoading = false;
    notifyListeners();
  }

  /// Calculate court metrics from inventory data
  CourtMetrics getCourtMetrics() {
    if (_inventoryData.isEmpty) return CourtMetrics.empty();

    // Get unique locations to avoid counting duplicates
    final uniqueLocations = <String, InventoryItem>{};
    for (var item in _inventoryData) {
      uniqueLocations[item.locationName] = item;
    }

    int totalCourts = 0;
    int regularCourts = 0;
    int familyCourts = 0;
    int tjos = 0;

    for (var item in uniqueLocations.values) {
      totalCourts += item.totalCourts;
      regularCourts += item.courtsCount;
      familyCourts += item.familyCourts;
      tjos += item.tjos;
    }

    return CourtMetrics(
      totalCourts: totalCourts,
      regularCourts: regularCourts,
      familyCourts: familyCourts,
      tjos: tjos,
    );
  }

  /// Calculate hardware summary from inventory data
  List<HardwareSummary> getHardwareSummary() {
    if (_inventoryData.isEmpty) return [];

    final Map<String, HardwareSummary> summaryMap = {};

    for (var item in _inventoryData) {
      final key = item.hardwareItem;
      if (key.isEmpty) continue;

      if (summaryMap.containsKey(key)) {
        final existing = summaryMap[key]!;
        summaryMap[key] = HardwareSummary(
          name: key,
          distributed: existing.distributed + item.distributedQty,
          required: existing.required + item.requiredQty,
          balance: existing.balance + item.balanceQty,
        );
      } else {
        summaryMap[key] = HardwareSummary(
          name: key,
          distributed: item.distributedQty,
          required: item.requiredQty,
          balance: item.balanceQty,
        );
      }
    }

    return summaryMap.values.toList();
  }

  /// Clear inventory data
  void clearData() {
    _inventoryData = [];
    _errorMessage = null;
    notifyListeners();
  }
}

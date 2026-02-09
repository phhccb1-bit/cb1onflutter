/// Model for a single inventory item
class InventoryItem {
  final String state;
  final String sessionDivision;
  final String locationName;
  final String hardwareItem;
  final int requiredQty;
  final int distributedQty;
  final int balanceQty;
  final int totalCourts;
  final int courtsCount;
  final int familyCourts;
  final int tjos;

  InventoryItem({
    required this.state,
    required this.sessionDivision,
    required this.locationName,
    required this.hardwareItem,
    required this.requiredQty,
    required this.distributedQty,
    required this.balanceQty,
    required this.totalCourts,
    required this.courtsCount,
    required this.familyCourts,
    required this.tjos,
  });

  factory InventoryItem.fromJson(Map<String, dynamic> json) {
    return InventoryItem(
      state: json['State']?.toString() ?? '',
      sessionDivision: json['Session_Division']?.toString() ?? '',
      locationName: json['Location_Name']?.toString() ?? '',
      hardwareItem: json['Hardware_Item']?.toString() ?? '',
      requiredQty: _parseInt(json['Required_Qty']),
      distributedQty: _parseInt(json['Distributed_Qty']),
      balanceQty: _parseInt(json['Balance_Qty']),
      totalCourts: _parseInt(json['Total_Courts']),
      courtsCount: _parseInt(json['Courts_Count']),
      familyCourts: _parseInt(json['Family_Courts']),
      tjos: _parseInt(json['TJOs']),
    );
  }

  static int _parseInt(dynamic value) {
    if (value == null) return 0;
    if (value is int) return value;
    if (value is double) return value.toInt();
    if (value is String) return int.tryParse(value) ?? 0;
    return 0;
  }
}

/// Model for aggregated hardware summary
class HardwareSummary {
  final String name;
  final int distributed;
  final int required;
  final int balance;

  HardwareSummary({
    required this.name,
    required this.distributed,
    required this.required,
    required this.balance,
  });

  bool get hasShortfall => balance < 0;
}

/// Model for court metrics
class CourtMetrics {
  final int totalCourts;
  final int regularCourts;
  final int familyCourts;
  final int tjos;

  CourtMetrics({
    required this.totalCourts,
    required this.regularCourts,
    required this.familyCourts,
    required this.tjos,
  });

  factory CourtMetrics.empty() {
    return CourtMetrics(
      totalCourts: 0,
      regularCourts: 0,
      familyCourts: 0,
      tjos: 0,
    );
  }
}

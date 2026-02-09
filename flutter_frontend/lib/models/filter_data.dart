/// Model for filter dropdown options
class FilterData {
  final List<String> states;
  final List<String> sessionDivisions;
  final List<String> locations;

  FilterData({
    required this.states,
    required this.sessionDivisions,
    required this.locations,
  });

  factory FilterData.fromJson(Map<String, dynamic> json) {
    return FilterData(
      states: List<String>.from(json['states'] ?? []),
      sessionDivisions: List<String>.from(json['session_divisions'] ?? []),
      locations: List<String>.from(json['locations'] ?? []),
    );
  }

  factory FilterData.empty() {
    return FilterData(
      states: ['All States'],
      sessionDivisions: ['All Divisions'],
      locations: ['ALL_LOCATIONS'],
    );
  }
}

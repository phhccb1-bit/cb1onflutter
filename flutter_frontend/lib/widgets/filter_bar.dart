import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/filter_provider.dart';
import 'searchable_dropdown.dart';

class FilterBar extends StatelessWidget {
  const FilterBar({super.key});

  @override
  Widget build(BuildContext context) {
    final filterProvider = context.watch<FilterProvider>();
    final isLoading = filterProvider.isLoading;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'FILTERS',
          style: TextStyle(
            fontSize: 10,
            fontWeight: FontWeight.w900,
            letterSpacing: 2,
            color: Colors.grey.shade400,
          ),
        ),
        const SizedBox(height: 12),
        
        // Desktop/Tablet: Horizontal layout
        LayoutBuilder(
          builder: (context, constraints) {
            if (constraints.maxWidth >= 600) {
              // Horizontal layout for larger screens
              return Row(
                children: [
                  Expanded(
                    child: SearchableDropdown(
                      label: 'State',
                      value: filterProvider.selectedState,
                      options: filterProvider.filterData.states,
                      onChanged: filterProvider.setSelectedState,
                      enabled: !isLoading,
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: SearchableDropdown(
                      label: 'Division',
                      value: filterProvider.selectedSession,
                      options: filterProvider.filterData.sessionDivisions,
                      onChanged: filterProvider.setSelectedSession,
                      enabled: !isLoading && filterProvider.selectedState != 'All States',
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: SearchableDropdown(
                      label: 'Location',
                      value: filterProvider.selectedLocation,
                      options: filterProvider.filterData.locations,
                      onChanged: filterProvider.setSelectedLocation,
                      enabled: !isLoading && filterProvider.selectedSession != 'All Divisions',
                    ),
                  ),
                ],
              );
            } else {
              // Vertical layout for mobile
              return Column(
                children: [
                  SearchableDropdown(
                    label: 'State',
                    value: filterProvider.selectedState,
                    options: filterProvider.filterData.states,
                    onChanged: filterProvider.setSelectedState,
                    enabled: !isLoading,
                  ),
                  const SizedBox(height: 12),
                  SearchableDropdown(
                    label: 'Division',
                    value: filterProvider.selectedSession,
                    options: filterProvider.filterData.sessionDivisions,
                    onChanged: filterProvider.setSelectedSession,
                    enabled: !isLoading && filterProvider.selectedState != 'All States',
                  ),
                  const SizedBox(height: 12),
                  SearchableDropdown(
                    label: 'Location',
                    value: filterProvider.selectedLocation,
                    options: filterProvider.filterData.locations,
                    onChanged: filterProvider.setSelectedLocation,
                    enabled: !isLoading && filterProvider.selectedSession != 'All Divisions',
                  ),
                ],
              );
            }
          },
        ),
      ],
    );
  }
}

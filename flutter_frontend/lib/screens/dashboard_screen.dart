import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/theme_provider.dart';
import '../providers/filter_provider.dart';
import '../providers/inventory_provider.dart';
import '../widgets/filter_bar.dart';
import '../widgets/metric_card.dart';
import '../widgets/hardware_card.dart';
import '../widgets/upload_dialog.dart';
import '../theme/app_theme.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  bool _mobileFiltersOpen = false;

  @override
  void initState() {
    super.initState();
    // Initialize filters on first build
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<FilterProvider>().initialize();
      _fetchInventory();
    });
  }

  Future<void> _fetchInventory() async {
    final filterProvider = context.read<FilterProvider>();
    final inventoryProvider = context.read<InventoryProvider>();
    
    await inventoryProvider.fetchInventory(
      state: filterProvider.selectedState,
      sessionDivision: filterProvider.selectedSession,
      location: filterProvider.selectedLocation,
    );
  }

  void _showUploadDialog() {
    showDialog(
      context: context,
      builder: (ctx) => const UploadDialog(),
    );
  }

  void _exportCSV() {
    // CSV export functionality
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('CSV export feature - implement with csv + share_plus packages'),
        duration: Duration(seconds: 3),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = context.watch<ThemeProvider>().isDarkMode;
    final filterProvider = context.watch<FilterProvider>();
    final inventoryProvider = context.watch<InventoryProvider>();
    final isLoading = inventoryProvider.isLoading;

    final metrics = inventoryProvider.getCourtMetrics();
    final hardwareSummary = inventoryProvider.getHardwareSummary();

    return Scaffold(
      body: Container(
        color: isDark ? AppTheme.darkBackground : AppTheme.lightBackground,
        child: SafeArea(
          child: Column(
            children: [
              // Mobile Header
              LayoutBuilder(
                builder: (context, constraints) {
                  if (constraints.maxWidth < 600) {
                    return _buildMobileHeader(isDark);
                  } else {
                    return const SizedBox.shrink();
                  }
                },
              ),

              // Mobile Filters (collapsible)
              LayoutBuilder(
                builder: (context, constraints) {
                  if (constraints.maxWidth < 600) {
                    return _buildMobileFilters(isDark, filterProvider);
                  } else {
                    return const SizedBox.shrink();
                  }
                },
              ),

              // Main Content
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Desktop Header
                      LayoutBuilder(
                        builder: (context, constraints) {
                          if (constraints.maxWidth >= 600) {
                            return _buildDesktopHeader(isDark, filterProvider);
                          } else {
                            return const SizedBox.shrink();
                          }
                        },
                      ),

                      const SizedBox(height: 24),

                      // Loading Indicator
                      if (isLoading)
                        Center(
                          child: Column(
                            children: [
                              const CircularProgressIndicator(),
                              const SizedBox(height: 16),
                              Text(
                                'Loading data...',
                                style: TextStyle(
                                  color: Colors.grey.shade400,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ],
                          ),
                        )
                      else ...[
                        // Metrics Grid
                        _buildMetricsSection(isDark, metrics),

                        const SizedBox(height: 32),

                        // Hardware Summary
                        _buildHardwareSection(isDark, hardwareSummary),
                      ],
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildMobileHeader(bool isDark) {
    final filterProvider = context.watch<FilterProvider>();
    final themeProvider = context.watch<ThemeProvider>();

    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: (isDark ? AppTheme.darkBackground : AppTheme.lightBackground).withOpacity(0.9),
        border: Border(
          bottom: BorderSide(
            color: Colors.white.withOpacity(isDark ? 0.1 : 0.2),
          ),
        ),
      ),
      child: Row(
        children: [
          Expanded(
            child: Row(
              children: [
                Icon(
                  Icons.location_on_rounded,
                  size: 16,
                  color: Colors.blue.shade500,
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    filterProvider.selectedLocation == 'ALL_LOCATIONS'
                        ? filterProvider.selectedSession
                        : filterProvider.selectedLocation,
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w900,
                      color: Colors.blue.shade600,
                      letterSpacing: 1,
                    ),
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ],
            ),
          ),
          Row(
            children: [
              // Upload Button
              IconButton(
                onPressed: _showUploadDialog,
                icon: Icon(
                  Icons.upload_rounded,
                  size: 20,
                  color: Colors.green.shade600,
                ),
              ),
              // Download Button
              IconButton(
                onPressed: _exportCSV,
                icon: Icon(
                  Icons.download_rounded,
                  size: 20,
                  color: Colors.blue.shade500,
                ),
              ),
              // Theme Toggle
              IconButton(
                onPressed: themeProvider.toggleTheme,
                icon: Icon(
                  isDark ? Icons.light_mode_rounded : Icons.dark_mode_rounded,
                  size: 20,
                  color: isDark ? Colors.amber.shade400 : Colors.grey.shade500,
                ),
              ),
              // Filter Toggle
              IconButton(
                onPressed: () {
                  setState(() {
                    _mobileFiltersOpen = !_mobileFiltersOpen;
                  });
                },
                icon: Icon(
                  Icons.filter_list_rounded,
                  size: 20,
                  color: Colors.grey.shade500,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildMobileFilters(bool isDark, FilterProvider filterProvider) {
    return AnimatedContainer(
      duration: const Duration(milliseconds: 200),
      height: _mobileFiltersOpen ? null : 0,
      padding: const EdgeInsets.all(16),
      margin: const EdgeInsets.symmetric(horizontal: 16),
      decoration: BoxDecoration(
        color: isDark ? AppTheme.darkBackground : AppTheme.lightBackground,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.2),
            blurRadius: 10,
            offset: const Offset(0, 5),
          ),
        ],
      ),
      child: Column(
        children: [
          SearchableDropdown(
            label: 'State',
            value: filterProvider.selectedState,
            options: filterProvider.filterData.states,
            onChanged: filterProvider.setSelectedState,
          ),
          const SizedBox(height: 12),
          SearchableDropdown(
            label: 'Division',
            value: filterProvider.selectedSession,
            options: filterProvider.filterData.sessionDivisions,
            onChanged: filterProvider.setSelectedSession,
          ),
          const SizedBox(height: 12),
          SearchableDropdown(
            label: 'Location',
            value: filterProvider.selectedLocation,
            options: filterProvider.filterData.locations,
            onChanged: filterProvider.setSelectedLocation,
          ),
        ],
      ),
    );
  }

  Widget _buildDesktopHeader(bool isDark, FilterProvider filterProvider) {
    final themeProvider = context.watch<ThemeProvider>();

    return Container(
      decoration: BoxDecoration(
        color: isDark ? AppTheme.darkBackground : AppTheme.lightBackground,
        borderRadius: BorderRadius.circular(24),
        boxShadow: [
          BoxShadow(
            color: isDark ? AppTheme.darkShadowDark : AppTheme.lightShadowDark,
            offset: const Offset(6, 6),
            blurRadius: 12,
          ),
          BoxShadow(
            color: isDark ? AppTheme.darkShadowLight : AppTheme.lightShadowLight,
            offset: const Offset(-6, -6),
            blurRadius: 12,
          ),
        ],
      ),
      padding: const EdgeInsets.all(24),
      child: Column(
        children: [
          // Header Row
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: isDark ? AppTheme.darkBackground : AppTheme.lightBackground,
                      borderRadius: BorderRadius.circular(24),
                      boxShadow: [
                        BoxShadow(
                          color: isDark ? AppTheme.darkShadowDark : AppTheme.lightShadowDark,
                          offset: const Offset(6, 6),
                          blurRadius: 12,
                          inset: true,
                        ),
                        BoxShadow(
                          color: isDark ? AppTheme.darkShadowLight : AppTheme.lightShadowLight,
                          offset: const Offset(-6, -6),
                          blurRadius: 12,
                          inset: true,
                        ),
                      ],
                    ),
                    child: Icon(
                      Icons.dashboard_rounded,
                      size: 28,
                      color: Colors.blue.shade500,
                    ),
                  ),
                  const SizedBox(width: 16),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Court',
                        style: Theme.of(context).textTheme.headlineLarge?.copyWith(
                              fontWeight: FontWeight.w300,
                            ),
                      ),
                      Text(
                        'INVENTORY',
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.w900,
                          letterSpacing: 5,
                          color: Colors.blue.shade600,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
              Row(
                children: [
                  IconButton(
                    onPressed: _showUploadDialog,
                    icon: Icon(
                      Icons.upload_rounded,
                      size: 24,
                      color: Colors.green.shade600,
                    ),
                  ),
                  const SizedBox(width: 8),
                  IconButton(
                    onPressed: _exportCSV,
                    icon: Icon(
                      Icons.download_rounded,
                      size: 24,
                      color: Colors.blue.shade500,
                    ),
                  ),
                  const SizedBox(width: 8),
                  IconButton(
                    onPressed: themeProvider.toggleTheme,
                    icon: Icon(
                      isDark ? Icons.light_mode_rounded : Icons.dark_mode_rounded,
                      size: 24,
                      color: isDark ? Colors.amber.shade400 : Colors.grey.shade500,
                    ),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 24),

          // Filters
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: isDark ? AppTheme.darkBackground : AppTheme.lightBackground,
              borderRadius: BorderRadius.circular(16),
              boxShadow: [
                BoxShadow(
                  color: isDark ? AppTheme.darkShadowDark : AppTheme.lightShadowDark,
                  offset: const Offset(6, 6),
                  blurRadius: 12,
                  inset: true,
                ),
                BoxShadow(
                  color: isDark ? AppTheme.darkShadowLight : AppTheme.lightShadowLight,
                  offset: const Offset(-6, -6),
                  blurRadius: 12,
                  inset: true,
                ),
              ],
            ),
            child: const FilterBar(),
          ),
        ],
      ),
    );
  }

  Widget _buildMetricsSection(bool isDark, CourtMetrics metrics) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'COURT METRICS',
          style: TextStyle(
            fontSize: 10,
            fontWeight: FontWeight.w900,
            letterSpacing: 2,
            color: Colors.grey.shade400,
          ),
        ),
        const SizedBox(height: 16),
        LayoutBuilder(
          builder: (context, constraints) {
            final crossAxisCount = constraints.maxWidth >= 600 ? 4 : 2;
            return GridView.count(
              crossAxisCount: crossAxisCount,
              crossAxisSpacing: 16,
              mainAxisSpacing: 16,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              children: [
                MetricCard(
                  title: 'Total Courts',
                  value: metrics.totalCourts,
                  icon: Icons.location_city_rounded,
                  color: Colors.blue.shade500,
                ),
                MetricCard(
                  title: 'Regular Cts',
                  value: metrics.regularCourts,
                  icon: Icons.gavel_rounded,
                  color: Colors.grey.shade500,
                ),
                MetricCard(
                  title: 'Family Cts',
                  value: metrics.familyCourts,
                  icon: Icons.people_rounded,
                  color: Colors.indigo.shade500,
                ),
                MetricCard(
                  title: 'TJOs',
                  value: metrics.tjos,
                  icon: Icons.place_rounded,
                  color: Colors.green.shade500,
                ),
              ],
            );
          },
        ),
      ],
    );
  }

  Widget _buildHardwareSection(bool isDark, List<HardwareSummary> hardwareSummary) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Text(
              'HARDWARE SUMMARY',
              style: TextStyle(
                fontSize: 10,
                fontWeight: FontWeight.w900,
                letterSpacing: 2,
                color: Colors.grey.shade400,
              ),
            ),
            const Spacer(),
            if (hardwareSummary.isNotEmpty)
              Text(
                '${hardwareSummary.length} items',
                style: TextStyle(
                  fontSize: 10,
                  color: Colors.grey.shade400,
                ),
              ),
          ],
        ),
        const SizedBox(height: 16),
        LayoutBuilder(
          builder: (context, constraints) {
            final crossAxisCount = constraints.maxWidth >= 900 ? 4 : (constraints.maxWidth >= 600 ? 2 : 2);
            return GridView.count(
              crossAxisCount: crossAxisCount,
              crossAxisSpacing: 16,
              mainAxisSpacing: 16,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              children: hardwareSummary
                  .map((hardware) => HardwareCard(hardware: hardware))
                  .toList(),
            );
          },
        ),
      ],
    );
  }
}

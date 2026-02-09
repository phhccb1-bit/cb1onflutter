import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/theme_provider.dart';
import '../theme/app_theme.dart';

class SearchableDropdown extends StatelessWidget {
  final String label;
  final String value;
  final List<String> options;
  final ValueChanged<String> onChanged;
  final bool enabled;

  const SearchableDropdown({
    super.key,
    required this.label,
    required this.value,
    required this.options,
    required this.onChanged,
    this.enabled = true,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = context.watch<ThemeProvider>().isDarkMode;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Label
        Text(
          label.toUpperCase(),
          style: TextStyle(
            fontSize: 10,
            fontWeight: FontWeight.w900,
            letterSpacing: 2,
            color: Colors.grey.shade400,
          ),
        ),
        const SizedBox(height: 8),

        // Dropdown Container
        Container(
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
          child: DropdownButtonFormField<String>(
            value: options.contains(value) ? value : options.first,
            decoration: const InputDecoration(
              border: InputBorder.none,
              contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            ),
            icon: Icon(
              Icons.keyboard_arrow_down_rounded,
              color: Colors.blue.shade500,
              size: 24,
            ),
            dropdownColor: isDark ? AppTheme.darkBackground : AppTheme.lightBackground,
            style: TextStyle(
              fontWeight: FontWeight.w700,
              fontSize: 14,
              color: isDark ? Colors.white : Colors.grey.shade700,
            ),
            selectedItemBuilder: (BuildContext context) {
              return options.map<Widget>((String item) {
                return Align(
                  alignment: Alignment.centerLeft,
                  child: Text(
                    item,
                    style: TextStyle(
                      fontWeight: FontWeight.w700,
                      fontSize: 14,
                      color: isDark ? Colors.white : Colors.grey.shade700,
                    ),
                  ),
                );
              }).toList();
            },
            items: options.map((String option) {
              return DropdownMenuItem<String>(
                value: option,
                child: Text(
                  option,
                  style: TextStyle(
                    fontWeight: FontWeight.w600,
                    color: isDark ? Colors.white : Colors.grey.shade700,
                  ),
                ),
              );
            }).toList(),
            onChanged: enabled
                ? (String? newValue) {
                    if (newValue != null) {
                      onChanged(newValue);
                    }
                  }
                : null,
          ),
        ),
      ],
    );
  }
}

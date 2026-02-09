import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/theme_provider.dart';
import '../theme/app_theme.dart';
import '../models/inventory_item.dart';

class HardwareCard extends StatelessWidget {
  final HardwareSummary hardware;

  const HardwareCard({super.key, required this.hardware});

  @override
  Widget build(BuildContext context) {
    final isDark = context.watch<ThemeProvider>().isDarkMode;
    final hasShortfall = hardware.balance < 0;

    // Get icon based on hardware name
    final icon = _getHardwareIcon(hardware.name);
    final displayName = _getDisplayName(hardware.name);

    return Container(
      height: 180,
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
        border: Border.all(
          color: Colors.white.withOpacity(isDark ? 0.1 : 0.2),
        ),
      ),
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          // Top Row: Icon and Status
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: Colors.white.withOpacity(isDark ? 0.05 : 0.5),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Icon(
                  icon,
                  size: 18,
                  color: Colors.blue.shade500,
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: hasShortfall
                      ? Colors.red.withOpacity(isDark ? 0.2 : 0.1)
                      : Colors.green.withOpacity(isDark ? 0.2 : 0.1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  hasShortfall ? 'SHORTFALL' : 'OK',
                  style: TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.w900,
                    color: hasShortfall ? Colors.red.shade500 : Colors.green.shade500,
                    letterSpacing: 1,
                  ),
                ),
              ),
            ],
          ),

          // Middle: Hardware Name and Distributed Qty
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                displayName,
                style: Theme.of(context).textTheme.labelMedium?.copyWith(
                      fontWeight: FontWeight.w700,
                      color: Colors.grey.shade500,
                      letterSpacing: 1,
                    ),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 4),
              Row(
                crossAxisAlignment: CrossAxisAlignment.baseline,
                textBaseline: TextBaseline.alphabetic,
                children: [
                  Text(
                    hardware.distributed.toString(),
                    style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                          fontWeight: FontWeight.w900,
                          height: 1,
                        ),
                  ),
                  const SizedBox(width: 4),
                  Text(
                    'SUPPLIED',
                    style: TextStyle(
                      fontSize: 10,
                      fontWeight: FontWeight.w900,
                      color: Colors.grey.shade400,
                      letterSpacing: 1,
                    ),
                  ),
                ],
              ),
            ],
          ),

          // Bottom: Required and Balance
          Container(
            padding: const EdgeInsets.only(top: 12),
            decoration: BoxDecoration(
              border: Border(
                top: BorderSide(
                  color: Colors.grey.shade200.withOpacity(isDark ? 0.2 : 1),
                ),
              ),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'REQ: ${hardware.required}',
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: Colors.grey.shade400,
                    letterSpacing: 0.5,
                  ),
                ),
                Text(
                  hardware.balance > 0 ? '+${hardware.balance}' : hardware.balance.toString(),
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w900,
                    color: hasShortfall ? Colors.red.shade500 : Colors.green.shade500,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  IconData _getHardwareIcon(String name) {
    switch (name.toUpperCase()) {
      case 'AIO':
        return Icons.computer_rounded;
      case 'MFP':
        return Icons.print_rounded;
      case 'SCANNERS':
        return Icons.scanner_rounded;
      case 'VC SETUP COMPLETE SET':
        return Icons.videocam_rounded;
      case 'VC CAMERA ONLY':
        return Icons.camera_alt_rounded;
      case 'PAS':
        return Icons.mic_rounded;
      case 'DISPLAY BOARD':
        return Icons.tv_rounded;
      case 'DLP':
        return Icons.print_rounded;
      default:
        return Icons.devices_other_rounded;
    }
  }

  String _getDisplayName(String name) {
    final displayNames = {
      'AIO': 'All-in-One Computer',
      'MFP': 'Multi-Function Printer',
      'Scanners': 'Document Scanners',
      'VC Setup Complete set': 'VC Complete Set',
      'VC Camera only': 'VC Camera Only',
      'PAS': 'Public Address System',
      'Display Board': 'Digital Display Board',
      'DLP': 'Duplex Laser Printer',
    };
    return displayNames[name] ?? name;
  }
}

import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

/// Neumorphic-inspired theme for CBOne Inventory App
class AppTheme {
  // Color constants
  static const Color lightBackground = Color(0xFFEEF0F4);
  static const Color darkBackground = Color(0xFF1A1F2C);
  
  static const Color lightShadowDark = Color(0xFFD1D9E6);
  static const Color lightShadowLight = Color(0xFFFFFFFF);
  
  static const Color darkShadowDark = Color(0xFF12161F);
  static const Color darkShadowLight = Color(0xFF222839);

  /// Light theme
  static ThemeData lightTheme = ThemeData(
    useMaterial3: true,
    brightness: Brightness.light,
    scaffoldBackgroundColor: lightBackground,
    
    // Color scheme
    colorScheme: ColorScheme.light(
      primary: Colors.blue.shade600,
      secondary: Colors.indigo.shade600,
      surface: lightBackground,
      error: Colors.red.shade500,
    ),
    
    // Text theme with Inter font
    textTheme: GoogleFonts.interTextTheme().apply(
      bodyColor: Colors.grey.shade700,
      displayColor: Colors.grey.shade800,
    ),
    
    // AppBar theme
    appBarTheme: AppBarTheme(
      backgroundColor: lightBackground,
      elevation: 0,
      iconTheme: IconThemeData(color: Colors.grey.shade700),
      titleTextStyle: GoogleFonts.inter(
        fontSize: 20,
        fontWeight: FontWeight.w700,
        color: Colors.grey.shade800,
      ),
    ),
    
    // Card theme
    cardTheme: CardTheme(
      color: lightBackground,
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(24),
      ),
    ),
    
    // Input decoration theme
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: lightBackground,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(16),
        borderSide: BorderSide.none,
      ),
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
    ),
  );

  /// Dark theme
  static ThemeData darkTheme = ThemeData(
    useMaterial3: true,
    brightness: Brightness.dark,
    scaffoldBackgroundColor: darkBackground,
    
    // Color scheme
    colorScheme: ColorScheme.dark(
      primary: Colors.blue.shade400,
      secondary: Colors.indigo.shade400,
      surface: darkBackground,
      error: Colors.red.shade400,
    ),
    
    // Text theme with Inter font
    textTheme: GoogleFonts.interTextTheme(ThemeData.dark().textTheme).apply(
      bodyColor: Colors.grey.shade300,
      displayColor: Colors.white,
    ),
    
    // AppBar theme
    appBarTheme: AppBarTheme(
      backgroundColor: darkBackground,
      elevation: 0,
      iconTheme: const IconThemeData(color: Colors.white),
      titleTextStyle: GoogleFonts.inter(
        fontSize: 20,
        fontWeight: FontWeight.w700,
        color: Colors.white,
      ),
    ),
    
    // Card theme
    cardTheme: CardTheme(
      color: darkBackground,
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(24),
      ),
    ),
    
    // Input decoration theme
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: darkBackground,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(16),
        borderSide: BorderSide.none,
      ),
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
    ),
  );

  /// Neumorphic flat decoration (light mode)
  static BoxDecoration neuFlatLight = BoxDecoration(
    color: lightBackground,
    borderRadius: BorderRadius.circular(24),
    boxShadow: const [
      BoxShadow(
        color: lightShadowDark,
        offset: Offset(6, 6),
        blurRadius: 12,
      ),
      BoxShadow(
        color: lightShadowLight,
        offset: Offset(-6, -6),
        blurRadius: 12,
      ),
    ],
  );

  /// Neumorphic flat decoration (dark mode)
  static BoxDecoration neuFlatDark = BoxDecoration(
    color: darkBackground,
    borderRadius: BorderRadius.circular(24),
    boxShadow: const [
      BoxShadow(
        color: darkShadowDark,
        offset: Offset(6, 6),
        blurRadius: 12,
      ),
      BoxShadow(
        color: darkShadowLight,
        offset: Offset(-6, -6),
        blurRadius: 12,
      ),
    ],
  );

  /// Neumorphic pressed decoration (light mode)
  static BoxDecoration neuPressedLight = BoxDecoration(
    color: lightBackground,
    borderRadius: BorderRadius.circular(16),
    boxShadow: const [
      BoxShadow(
        color: lightShadowDark,
        offset: Offset(6, 6),
        blurRadius: 12,
        inset: true,
      ),
      BoxShadow(
        color: lightShadowLight,
        offset: Offset(-6, -6),
        blurRadius: 12,
        inset: true,
      ),
    ],
  );

  /// Neumorphic pressed decoration (dark mode)
  static BoxDecoration neuPressedDark = BoxDecoration(
    color: darkBackground,
    borderRadius: BorderRadius.circular(16),
    boxShadow: const [
      BoxShadow(
        color: darkShadowDark,
        offset: Offset(6, 6),
        blurRadius: 12,
        inset: true,
      ),
      BoxShadow(
        color: darkShadowLight,
        offset: Offset(-6, -6),
        blurRadius: 12,
        inset: true,
      ),
    ],
  );
}

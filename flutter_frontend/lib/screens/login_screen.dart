import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';
import '../providers/theme_provider.dart';
import '../theme/app_theme.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _passwordController = TextEditingController();
  final _formKey = GlobalKey<FormState>();

  @override
  void dispose() {
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _handleLogin() async {
    if (!_formKey.currentState!.validate()) return;

    final authProvider = context.read<AuthProvider>();
    final success = await authProvider.login(_passwordController.text);

    if (!success && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(authProvider.errorMessage ?? 'Login failed'),
          backgroundColor: Colors.red,
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = context.watch<ThemeProvider>().isDarkMode;
    final authProvider = context.watch<AuthProvider>();

    return Scaffold(
      body: Container(
        decoration: BoxDecoration(
          color: isDark ? AppTheme.darkBackground : AppTheme.lightBackground,
        ),
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: Container(
              constraints: const BoxConstraints(maxWidth: 400),
              decoration: isDark ? AppTheme.neuFlatDark : AppTheme.neuFlatLight,
              padding: const EdgeInsets.all(32),
              child: Form(
                key: _formKey,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    // Lock Icon
                    Container(
                      width: 96,
                      height: 96,
                      decoration: BoxDecoration(
                        color: isDark ? AppTheme.darkBackground : AppTheme.lightBackground,
                        borderRadius: BorderRadius.circular(32),
                        boxShadow: isDark
                            ? [
                                const BoxShadow(
                                  color: AppTheme.darkShadowDark,
                                  offset: Offset(6, 6),
                                  blurRadius: 12,
                                  inset: true,
                                ),
                                const BoxShadow(
                                  color: AppTheme.darkShadowLight,
                                  offset: Offset(-6, -6),
                                  blurRadius: 12,
                                  inset: true,
                                ),
                              ]
                            : [
                                const BoxShadow(
                                  color: AppTheme.lightShadowDark,
                                  offset: Offset(6, 6),
                                  blurRadius: 12,
                                  inset: true,
                                ),
                                const BoxShadow(
                                  color: AppTheme.lightShadowLight,
                                  offset: Offset(-6, -6),
                                  blurRadius: 12,
                                  inset: true,
                                ),
                              ],
                      ),
                      child: Icon(
                        Icons.lock_rounded,
                        size: 44,
                        color: Colors.blue.shade500,
                      ),
                    ),
                    const SizedBox(height: 32),

                    // Title
                    Text(
                      'Access Locked',
                      style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                            fontWeight: FontWeight.w900,
                            letterSpacing: -0.5,
                          ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'DCH INVENTORY MANAGEMENT',
                      style: Theme.of(context).textTheme.labelSmall?.copyWith(
                            fontWeight: FontWeight.w900,
                            letterSpacing: 3,
                            color: Colors.grey.shade400,
                          ),
                    ),
                    const SizedBox(height: 32),

                    // Password Input
                    Container(
                      decoration: BoxDecoration(
                        color: isDark ? AppTheme.darkBackground : AppTheme.lightBackground,
                        borderRadius: BorderRadius.circular(16),
                        boxShadow: isDark
                            ? [
                                const BoxShadow(
                                  color: AppTheme.darkShadowDark,
                                  offset: Offset(6, 6),
                                  blurRadius: 12,
                                  inset: true,
                                ),
                                const BoxShadow(
                                  color: AppTheme.darkShadowLight,
                                  offset: Offset(-6, -6),
                                  blurRadius: 12,
                                  inset: true,
                                ),
                              ]
                            : [
                                const BoxShadow(
                                  color: AppTheme.lightShadowDark,
                                  offset: Offset(6, 6),
                                  blurRadius: 12,
                                  inset: true,
                                ),
                                const BoxShadow(
                                  color: AppTheme.lightShadowLight,
                                  offset: Offset(-6, -6),
                                  blurRadius: 12,
                                  inset: true,
                                ),
                              ],
                      ),
                      child: TextFormField(
                        controller: _passwordController,
                        obscureText: true,
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                          fontWeight: FontWeight.w700,
                          fontSize: 16,
                        ),
                        decoration: const InputDecoration(
                          hintText: 'Enter Access Key',
                          border: InputBorder.none,
                          contentPadding: EdgeInsets.all(16),
                        ),
                        validator: (value) {
                          if (value == null || value.isEmpty) {
                            return 'Please enter access key';
                          }
                          return null;
                        },
                        onFieldSubmitted: (_) => _handleLogin(),
                      ),
                    ),
                    const SizedBox(height: 16),

                    // Login Button
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        onPressed: authProvider.isLoading ? null : _handleLogin,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.blue.shade600,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.all(16),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(16),
                          ),
                          elevation: 8,
                          shadowColor: Colors.blue.shade600.withOpacity(0.3),
                        ),
                        child: authProvider.isLoading
                            ? const SizedBox(
                                height: 20,
                                width: 20,
                                child: CircularProgressIndicator(
                                  strokeWidth: 2,
                                  valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                                ),
                              )
                            : const Text(
                                'Unlock Dashboard',
                                style: TextStyle(
                                  fontWeight: FontWeight.w900,
                                  fontSize: 16,
                                ),
                              ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

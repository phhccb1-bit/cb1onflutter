import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/theme_provider.dart';
import '../providers/auth_provider.dart';
import '../services/api_service.dart';
import '../theme/app_theme.dart';

class UploadDialog extends StatefulWidget {
  const UploadDialog({super.key});

  @override
  State<UploadDialog> createState() => _UploadDialogState();
}

class _UploadDialogState extends State<UploadDialog> {
  final _adminPasswordController = TextEditingController();
  final _formKey = GlobalKey<FormState>();
  String _step = 'auth'; // 'auth' or 'upload'
  bool _isUploading = false;
  String? _errorMessage;

  @override
  void dispose() {
    _adminPasswordController.dispose();
    super.dispose();
  }

  Future<void> _verifyAdmin() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() {
      _isUploading = true;
      _errorMessage = null;
    });

    final apiService = ApiService();
    final success = await apiService.verifyAdminPassword(_adminPasswordController.text);

    if (mounted) {
      setState(() {
        _isUploading = false;
        if (success) {
          _step = 'upload';
        } else {
          _errorMessage = 'Incorrect Admin Password';
        }
      });
    }
  }

  Future<void> _uploadFile() async {
    setState(() {
      _isUploading = true;
      _errorMessage = null;
    });

    try {
      final apiService = ApiService();
      final success = await apiService.uploadFile(_filePath!);

      if (mounted) {
        setState(() => _isUploading = false);
        
        if (success) {
          if (context.mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(
                content: Text('Data file updated successfully. Reloading...'),
                backgroundColor: Colors.green,
              ),
            );
            // Restart the app to reload data
            // In a real app, you'd trigger a refresh instead
          }
          Navigator.of(context).pop();
        } else {
          setState(() => _errorMessage = 'Upload failed');
        }
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _isUploading = false;
          _errorMessage = 'Upload failed: ${e.toString()}';
        });
      }
    }
  }

  String? _filePath;

  @override
  Widget build(BuildContext context) {
    final isDark = context.watch<ThemeProvider>().isDarkMode;

    return Dialog(
      backgroundColor: Colors.transparent,
      child: Container(
        constraints: const BoxConstraints(maxWidth: 400),
        decoration: BoxDecoration(
          color: isDark ? AppTheme.darkBackground : AppTheme.lightBackground,
          borderRadius: BorderRadius.circular(32),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.3),
              blurRadius: 20,
              offset: const Offset(0, 10),
            ),
          ],
        ),
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // Close button
            Align(
              alignment: Alignment.topRight,
              child: IconButton(
                onPressed: () => Navigator.of(context).pop(),
                icon: Icon(
                  Icons.close_rounded,
                  color: Colors.grey.shade400,
                ),
              ),
            ),
            const SizedBox(height: 16),

            // Icon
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
                _step == 'auth' ? Icons.admin_panel_settings_rounded : Icons.upload_rounded,
                size: 32,
                color: Colors.red.shade500,
              ),
            ),
            const SizedBox(height: 24),

            // Title
            Text(
              _step == 'auth' ? 'Admin Authorization' : 'Update Data Source',
              style: Theme.of(context).textTheme.titleLarge?.copyWith(
                    fontWeight: FontWeight.w900,
                  ),
            ),
            const SizedBox(height: 8),
            Text(
              _step == 'auth' ? 'Restricted Action' : 'Select data.xlsx to update',
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w900,
                letterSpacing: 2,
                color: Colors.grey.shade400,
              ),
            ),
            const SizedBox(height: 24),

            // Error message
            if (_errorMessage != null)
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.red.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.red.withOpacity(0.3)),
                ),
                child: Text(
                  _errorMessage!,
                  style: TextStyle(
                    color: Colors.red.shade500,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            const SizedBox(height: 16),

            // Content based on step
            if (_step == 'auth')
              Form(
                key: _formKey,
                child: Column(
                  children: [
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
                      child: TextFormField(
                        controller: _adminPasswordController,
                        obscureText: true,
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                          fontWeight: FontWeight.w700,
                        ),
                        decoration: const InputDecoration(
                          hintText: 'Enter Admin Password',
                          border: InputBorder.none,
                          contentPadding: EdgeInsets.all(16),
                        ),
                        validator: (value) {
                          if (value == null || value.isEmpty) {
                            return 'Please enter password';
                          }
                          return null;
                        },
                      ),
                    ),
                    const SizedBox(height: 16),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        onPressed: _isUploading ? null : _verifyAdmin,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: isDark ? Colors.white : Colors.grey.shade800,
                          foregroundColor: isDark ? Colors.grey.shade800 : Colors.white,
                          padding: const EdgeInsets.all(16),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(16),
                          ),
                        ),
                        child: _isUploading
                            ? const SizedBox(
                                height: 20,
                                width: 20,
                                child: CircularProgressIndicator(strokeWidth: 2),
                              )
                            : const Text(
                                'Verify',
                                style: TextStyle(
                                  fontWeight: FontWeight.w900,
                                ),
                              ),
                      ),
                    ),
                  ],
                ),
              )
            else
              Column(
                children: [
                  ElevatedButton.icon(
                    onPressed: _isUploading
                        ? null
                        : () async {
                            final result = await showDialog<String>(
                              context: context,
                              builder: (ctx) => _FilePickerDialog(isDark: isDark),
                            );
                            if (result != null) {
                              setState(() => _filePath = result);
                            }
                          },
                    icon: const Icon(Icons.file_upload_rounded),
                    label: const Text('Choose Excel File'),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.green.shade600,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(16),
                      ),
                    ),
                  ),
                  if (_filePath != null) ...[
                    const SizedBox(height: 12),
                    Text(
                      'Selected: ${_filePath!.split('/').last}',
                      style: TextStyle(
                        fontSize: 12,
                        color: Colors.grey.shade400,
                      ),
                    ),
                  ],
                  if (_filePath != null) ...[
                    const SizedBox(height: 16),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        onPressed: _isUploading ? null : _uploadFile,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.green.shade600,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.all(16),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(16),
                          ),
                        ),
                        child: _isUploading
                            ? const SizedBox(
                                height: 20,
                                width: 20,
                                child: CircularProgressIndicator(
                                  strokeWidth: 2,
                                  valueColor: AlwaysStoppedAnimation(Colors.white),
                                ),
                              )
                            : const Text(
                                'Upload & Update',
                                style: TextStyle(fontWeight: FontWeight.w900),
                              ),
                      ),
                    ),
                  ],
                ],
              ),
          ],
        ),
      ),
    );
  }
}

class _FilePickerDialog extends StatelessWidget {
  final bool isDark;

  const _FilePickerDialog({required this.isDark});

  @override
  Widget build(BuildContext context) {
    // In a real app, you'd use file_picker package
    // For demo purposes, we'll just return a mock file path
    return AlertDialog(
      backgroundColor: isDark ? AppTheme.darkBackground : AppTheme.lightBackground,
      title: Text(
        'Select data.xlsx',
        style: TextStyle(
          color: isDark ? Colors.white : Colors.grey.shade800,
        ),
      ),
      content: Text(
        'In a production app, this would open the native file picker. For testing, click Confirm to simulate file selection.',
        style: TextStyle(
          color: isDark ? Colors.grey.shade400 : Colors.grey.shade600,
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: Text(
            'Cancel',
            style: TextStyle(color: Colors.grey.shade400),
          ),
        ),
        ElevatedButton(
          onPressed: () => Navigator.of(context).pop('/path/to/data.xlsx'),
          style: ElevatedButton.styleFrom(
            backgroundColor: Colors.green.shade600,
            foregroundColor: Colors.white,
          ),
          child: const Text('Confirm'),
        ),
      ],
    );
  }
}

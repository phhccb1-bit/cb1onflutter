/// API Configuration for CBOne Inventory App
/// 
/// Update [baseUrl] with your Render deployment URL after deploying the backend
class ApiConfig {
  // TODO: Replace with your Render URL after deployment
  // Example: 'https://cbone-v5-api.onrender.com'
  static const String baseUrl = 'http://127.0.0.1:8000';
  
  // API Endpoints
  static const String verifyPassword = '/api/verify-password';
  static const String verifyAdmin = '/api/verify-admin';
  static const String filters = '/api/filters';
  static const String inventory = '/api/inventory';
  static const String upload = '/api/upload';
  
  // Timeout durations
  static const Duration connectTimeout = Duration(seconds: 30);
  static const Duration receiveTimeout = Duration(seconds: 30);
}

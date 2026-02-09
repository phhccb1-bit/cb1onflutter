import 'package:dio/dio.dart';
import '../config/api_config.dart';
import '../models/filter_data.dart';
import '../models/inventory_item.dart';

/// API Service for all backend communication
class ApiService {
  late final Dio _dio;

  ApiService() {
    _dio = Dio(BaseOptions(
      baseUrl: ApiConfig.baseUrl,
      connectTimeout: ApiConfig.connectTimeout,
      receiveTimeout: ApiConfig.receiveTimeout,
      headers: {
        'Content-Type': 'application/json',
      },
    ));

    // Add interceptor for logging (optional, useful for debugging)
    _dio.interceptors.add(LogInterceptor(
      requestBody: true,
      responseBody: true,
      error: true,
    ));
  }

  /// Verify login password
  Future<bool> verifyPassword(String password) async {
    try {
      final response = await _dio.post(
        ApiConfig.verifyPassword,
        data: {'password': password},
      );
      return response.data['success'] == true;
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        return false;
      }
      rethrow;
    }
  }

  /// Verify admin password for file upload
  Future<bool> verifyAdminPassword(String password) async {
    try {
      final response = await _dio.post(
        ApiConfig.verifyAdmin,
        data: {'password': password},
      );
      return response.data['success'] == true;
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        return false;
      }
      rethrow;
    }
  }

  /// Get filter options (states, divisions, locations)
  Future<FilterData> getFilters({
    String state = 'All States',
    String sessionDivision = 'All Divisions',
  }) async {
    try {
      final response = await _dio.get(
        ApiConfig.filters,
        queryParameters: {
          'state': state,
          'session_division': sessionDivision,
        },
      );
      return FilterData.fromJson(response.data);
    } catch (e) {
      print('[API ERROR] getFilters: $e');
      return FilterData.empty();
    }
  }

  /// Get inventory data
  Future<List<InventoryItem>> getInventory({
    String state = 'All States',
    String sessionDivision = 'All Divisions',
    String location = 'ALL_LOCATIONS',
  }) async {
    try {
      final response = await _dio.get(
        ApiConfig.inventory,
        queryParameters: {
          'state': state,
          'session_division': sessionDivision,
          'location': location,
        },
      );

      final List<dynamic> data = response.data;
      return data.map((json) => InventoryItem.fromJson(json)).toList();
    } catch (e) {
      print('[API ERROR] getInventory: $e');
      return [];
    }
  }

  /// Upload Excel file
  Future<bool> uploadFile(String filePath) async {
    try {
      final formData = FormData.fromMap({
        'file': await MultipartFile.fromFile(filePath),
      });

      final response = await _dio.post(
        ApiConfig.upload,
        data: formData,
      );

      return response.statusCode == 200;
    } catch (e) {
      print('[API ERROR] uploadFile: $e');
      return false;
    }
  }
}

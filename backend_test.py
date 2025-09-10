#!/usr/bin/env python3
"""
Backend API Testing for Tech Blog Platform - Supabase Integration
Tests all API endpoints and database operations
"""

import requests
import json
import sys
import os
from datetime import datetime

# Get base URL from environment
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Use external URL for testing
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://hackcode-blog.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

class TechBlogAPITester:
    def __init__(self):
        self.session = requests.Session()
        self.test_results = []
        self.failed_tests = []
        
    def log_test(self, test_name, success, message, response_data=None):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        
        self.test_results.append({
            'test': test_name,
            'success': success,
            'message': message,
            'response_data': response_data,
            'timestamp': datetime.now().isoformat()
        })
        
        if not success:
            self.failed_tests.append(test_name)
    
    def test_get_all_posts(self):
        """Test GET /api/posts - fetch all posts"""
        try:
            response = self.session.get(f"{API_BASE}/posts")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test(
                        "GET /api/posts", 
                        True, 
                        f"Successfully fetched {len(data)} posts",
                        {'count': len(data), 'sample': data[:1] if data else []}
                    )
                    return data
                else:
                    self.log_test("GET /api/posts", False, f"Expected list, got {type(data)}")
            else:
                self.log_test("GET /api/posts", False, f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("GET /api/posts", False, f"Exception: {str(e)}")
        
        return []
    
    def test_get_post_by_slug(self):
        """Test GET /api/posts?slug=welcome-to-tech-blog-platform"""
        try:
            slug = "welcome-to-tech-blog-platform"
            response = self.session.get(f"{API_BASE}/posts?slug={slug}")
            
            if response.status_code == 200:
                data = response.json()
                if data and isinstance(data, dict):
                    if 'slug' in data and data['slug'] == slug:
                        self.log_test(
                            "GET /api/posts?slug=welcome-to-tech-blog-platform", 
                            True, 
                            f"Successfully fetched post: {data.get('title', 'No title')}",
                            {'title': data.get('title'), 'slug': data.get('slug')}
                        )
                        return data
                    else:
                        self.log_test("GET /api/posts?slug=welcome-to-tech-blog-platform", False, "Post found but slug doesn't match")
                else:
                    self.log_test("GET /api/posts?slug=welcome-to-tech-blog-platform", False, "No post found with this slug")
            else:
                self.log_test("GET /api/posts?slug=welcome-to-tech-blog-platform", False, f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("GET /api/posts?slug=welcome-to-tech-blog-platform", False, f"Exception: {str(e)}")
        
        return None
    
    def test_get_posts_by_category(self):
        """Test GET /api/posts?category=Coding"""
        try:
            category = "Coding"
            response = self.session.get(f"{API_BASE}/posts?category={category}")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    # Check if all posts have the correct category
                    valid_category = all(post.get('category') == category for post in data)
                    if valid_category:
                        self.log_test(
                            "GET /api/posts?category=Coding", 
                            True, 
                            f"Successfully fetched {len(data)} posts in {category} category",
                            {'count': len(data), 'category': category}
                        )
                    else:
                        self.log_test("GET /api/posts?category=Coding", False, "Some posts don't match the category filter")
                    return data
                else:
                    self.log_test("GET /api/posts?category=Coding", False, f"Expected list, got {type(data)}")
            else:
                self.log_test("GET /api/posts?category=Coding", False, f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("GET /api/posts?category=Coding", False, f"Exception: {str(e)}")
        
        return []
    
    def test_get_featured_posts(self):
        """Test GET /api/posts?featured=true"""
        try:
            response = self.session.get(f"{API_BASE}/posts?featured=true")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    # Check if all posts are featured
                    valid_featured = all(post.get('featured') == True for post in data)
                    if valid_featured:
                        self.log_test(
                            "GET /api/posts?featured=true", 
                            True, 
                            f"Successfully fetched {len(data)} featured posts",
                            {'count': len(data)}
                        )
                    else:
                        self.log_test("GET /api/posts?featured=true", False, "Some posts are not marked as featured")
                    return data
                else:
                    self.log_test("GET /api/posts?featured=true", False, f"Expected list, got {type(data)}")
            else:
                self.log_test("GET /api/posts?featured=true", False, f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("GET /api/posts?featured=true", False, f"Exception: {str(e)}")
        
        return []
    
    def test_create_contact(self):
        """Test POST /api/posts with path=contacts"""
        try:
            contact_data = {
                "path": "contacts",
                "name": "John Doe",
                "email": "john.doe@example.com",
                "subject": "Test Contact Form",
                "message": "This is a test message from the API testing suite."
            }
            
            response = self.session.post(
                f"{API_BASE}/posts",
                json=contact_data,
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') == True:
                    self.log_test(
                        "POST /api/posts (contacts)", 
                        True, 
                        "Successfully created contact form submission",
                        {'contact_id': data.get('data', {}).get('id')}
                    )
                    return data
                else:
                    self.log_test("POST /api/posts (contacts)", False, f"Unexpected response format: {data}")
            else:
                self.log_test("POST /api/posts (contacts)", False, f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("POST /api/posts (contacts)", False, f"Exception: {str(e)}")
        
        return None
    
    def test_create_post(self):
        """Test POST /api/posts with path=posts (requires auth)"""
        try:
            post_data = {
                "path": "posts",
                "title": "Test Blog Post",
                "content": "This is a test blog post created by the API testing suite.",
                "category": "Testing",
                "excerpt": "A test post for API validation",
                "featured": False
            }
            
            # Try without auth first (should fail)
            response = self.session.post(
                f"{API_BASE}/posts",
                json=post_data,
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code == 401:
                self.log_test(
                    "POST /api/posts (posts) - Auth Check", 
                    True, 
                    "Correctly rejected unauthorized post creation",
                    {'status_code': response.status_code}
                )
            else:
                self.log_test("POST /api/posts (posts) - Auth Check", False, f"Expected 401, got {response.status_code}")
                
        except Exception as e:
            self.log_test("POST /api/posts (posts) - Auth Check", False, f"Exception: {str(e)}")
    
    def test_invalid_endpoint(self):
        """Test error handling for invalid endpoints"""
        try:
            invalid_data = {
                "path": "invalid_endpoint",
                "data": "test"
            }
            
            response = self.session.post(
                f"{API_BASE}/posts",
                json=invalid_data,
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code == 404:
                data = response.json()
                if 'error' in data and 'Invalid endpoint' in data['error']:
                    self.log_test(
                        "POST /api/posts (invalid endpoint)", 
                        True, 
                        "Correctly handled invalid endpoint",
                        {'error_message': data['error']}
                    )
                else:
                    self.log_test("POST /api/posts (invalid endpoint)", False, f"Unexpected error format: {data}")
            else:
                self.log_test("POST /api/posts (invalid endpoint)", False, f"Expected 404, got {response.status_code}")
                
        except Exception as e:
            self.log_test("POST /api/posts (invalid endpoint)", False, f"Exception: {str(e)}")
    
    def test_database_connection(self):
        """Test basic database connectivity by checking if we can fetch posts"""
        try:
            response = self.session.get(f"{API_BASE}/posts?limit=1")
            
            if response.status_code == 200:
                data = response.json()
                self.log_test(
                    "Database Connection Test", 
                    True, 
                    "Successfully connected to Supabase database",
                    {'response_type': type(data).__name__}
                )
                return True
            else:
                self.log_test("Database Connection Test", False, f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("Database Connection Test", False, f"Exception: {str(e)}")
        
        return False
    
    def test_search_functionality(self):
        """Test search functionality"""
        try:
            search_term = "blog"
            response = self.session.get(f"{API_BASE}/posts?search={search_term}")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test(
                        "GET /api/posts?search=blog", 
                        True, 
                        f"Search returned {len(data)} results",
                        {'search_term': search_term, 'results_count': len(data)}
                    )
                    return data
                else:
                    self.log_test("GET /api/posts?search=blog", False, f"Expected list, got {type(data)}")
            else:
                self.log_test("GET /api/posts?search=blog", False, f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("GET /api/posts?search=blog", False, f"Exception: {str(e)}")
        
        return []
    
    def run_all_tests(self):
        """Run all backend API tests"""
        print("=" * 80)
        print("TECH BLOG PLATFORM - SUPABASE INTEGRATION TESTING")
        print("=" * 80)
        print(f"Testing API Base URL: {API_BASE}")
        print()
        
        # Test database connection first
        if not self.test_database_connection():
            print("❌ Database connection failed. Stopping tests.")
            return False
        
        print()
        print("Running API Endpoint Tests...")
        print("-" * 40)
        
        # Run all API tests
        self.test_get_all_posts()
        self.test_get_post_by_slug()
        self.test_get_posts_by_category()
        self.test_get_featured_posts()
        self.test_search_functionality()
        self.test_create_contact()
        self.test_create_post()  # Auth test
        self.test_invalid_endpoint()
        
        # Print summary
        print()
        print("=" * 80)
        print("TEST SUMMARY")
        print("=" * 80)
        
        total_tests = len(self.test_results)
        passed_tests = len([t for t in self.test_results if t['success']])
        failed_tests = len(self.failed_tests)
        
        print(f"Total Tests: {total_tests}")
        print(f"Passed: {passed_tests}")
        print(f"Failed: {failed_tests}")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if self.failed_tests:
            print()
            print("Failed Tests:")
            for test in self.failed_tests:
                print(f"  - {test}")
        
        print()
        print("Detailed Results:")
        for result in self.test_results:
            status = "✅" if result['success'] else "❌"
            print(f"  {status} {result['test']}: {result['message']}")
        
        return failed_tests == 0

def main():
    """Main test execution"""
    tester = TechBlogAPITester()
    success = tester.run_all_tests()
    
    # Exit with appropriate code
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()
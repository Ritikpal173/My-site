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
    
    def test_view_count_increment(self):
        """Test view count increment when fetching single post by slug"""
        try:
            slug = "welcome-to-tech-blog-platform"
            
            # First, get the current view count
            response1 = self.session.get(f"{API_BASE}/posts?slug={slug}")
            if response1.status_code != 200:
                self.log_test("View Count Increment Test", False, f"Failed to fetch initial post: HTTP {response1.status_code}")
                return
            
            data1 = response1.json()
            initial_view_count = data1.get('viewCount', 0)
            
            # Wait a moment and fetch again to trigger view count increment
            import time
            time.sleep(1)
            
            response2 = self.session.get(f"{API_BASE}/posts?slug={slug}")
            if response2.status_code != 200:
                self.log_test("View Count Increment Test", False, f"Failed to fetch post second time: HTTP {response2.status_code}")
                return
            
            data2 = response2.json()
            new_view_count = data2.get('viewCount', 0)
            
            # Check if view count incremented
            if new_view_count > initial_view_count:
                self.log_test(
                    "View Count Increment Test", 
                    True, 
                    f"View count incremented from {initial_view_count} to {new_view_count}",
                    {'initial_count': initial_view_count, 'new_count': new_view_count}
                )
                return True
            else:
                self.log_test(
                    "View Count Increment Test", 
                    False, 
                    f"View count did not increment (remained at {initial_view_count})",
                    {'initial_count': initial_view_count, 'new_count': new_view_count}
                )
                return False
                
        except Exception as e:
            self.log_test("View Count Increment Test", False, f"Exception: {str(e)}")
            return False
    
    def test_multiple_contact_submissions(self):
        """Test multiple contact form submissions with different data"""
        try:
            contact_submissions = [
                {
                    "path": "contacts",
                    "name": "Alice Johnson",
                    "email": "alice.johnson@example.com",
                    "subject": "Website Feedback",
                    "message": "Great blog platform! Love the design and functionality."
                },
                {
                    "path": "contacts",
                    "name": "Bob Smith",
                    "email": "bob.smith@example.com",
                    "subject": "Technical Question",
                    "message": "I have a question about the API integration. Can you help?"
                },
                {
                    "path": "contacts",
                    "name": "Carol Davis",
                    "email": "carol.davis@example.com",
                    "subject": "Partnership Inquiry",
                    "message": "I'm interested in discussing a potential partnership opportunity."
                }
            ]
            
            successful_submissions = 0
            
            for i, contact_data in enumerate(contact_submissions, 1):
                response = self.session.post(
                    f"{API_BASE}/posts",
                    json=contact_data,
                    headers={'Content-Type': 'application/json'}
                )
                
                if response.status_code == 200:
                    data = response.json()
                    if data.get('success') == True:
                        successful_submissions += 1
                        print(f"  ✅ Contact submission {i}/3 successful")
                    else:
                        print(f"  ❌ Contact submission {i}/3 failed: Unexpected response format")
                else:
                    print(f"  ❌ Contact submission {i}/3 failed: HTTP {response.status_code}")
            
            if successful_submissions == len(contact_submissions):
                self.log_test(
                    "Multiple Contact Submissions Test", 
                    True, 
                    f"All {successful_submissions} contact submissions successful",
                    {'successful_count': successful_submissions, 'total_count': len(contact_submissions)}
                )
                return True
            else:
                self.log_test(
                    "Multiple Contact Submissions Test", 
                    False, 
                    f"Only {successful_submissions}/{len(contact_submissions)} contact submissions successful",
                    {'successful_count': successful_submissions, 'total_count': len(contact_submissions)}
                )
                return False
                
        except Exception as e:
            self.log_test("Multiple Contact Submissions Test", False, f"Exception: {str(e)}")
            return False
    
    def run_focused_rls_tests(self):
        """Run focused tests for RLS policy fixes"""
        print("=" * 80)
        print("FOCUSED RLS POLICY VERIFICATION TESTS")
        print("=" * 80)
        print(f"Testing API Base URL: {API_BASE}")
        print()
        
        # Test database connection first
        if not self.test_database_connection():
            print("❌ Database connection failed. Stopping tests.")
            return False
        
        print()
        print("Running RLS Policy Fix Verification...")
        print("-" * 50)
        
        # Test the previously failing endpoints
        print("\n1. Testing Contact Form Submission (Previously Failing):")
        contact_success = self.test_create_contact()
        
        print("\n2. Testing Multiple Contact Submissions:")
        multiple_contact_success = self.test_multiple_contact_submissions()
        
        print("\n3. Testing View Count Increment (Previously Failing):")
        view_count_success = self.test_view_count_increment()
        
        print("\n4. Quick verification of existing functionality:")
        self.test_get_all_posts()
        self.test_get_post_by_slug()
        self.test_get_posts_by_category()
        
        # Print focused summary
        print()
        print("=" * 80)
        print("RLS POLICY FIX VERIFICATION SUMMARY")
        print("=" * 80)
        
        critical_tests = [
            ("Contact Form Submission", contact_success is not None),
            ("Multiple Contact Submissions", multiple_contact_success),
            ("View Count Increment", view_count_success)
        ]
        
        passed_critical = sum(1 for _, success in critical_tests if success)
        total_critical = len(critical_tests)
        
        print(f"Critical RLS Fix Tests: {passed_critical}/{total_critical} passed")
        
        for test_name, success in critical_tests:
            status = "✅ WORKING" if success else "❌ STILL FAILING"
            print(f"  {status} {test_name}")
        
        # Overall assessment
        if passed_critical == total_critical:
            print("\n🎉 SUCCESS: All RLS policy fixes are working correctly!")
            print("   - Contact form submissions now work")
            print("   - View count increment is functioning")
            print("   - No more RLS policy violation errors")
        else:
            print(f"\n⚠️  PARTIAL SUCCESS: {passed_critical}/{total_critical} critical tests passed")
            print("   Some RLS policy issues may still exist")
        
        return passed_critical == total_critical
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
    """Main test execution - Run focused RLS policy verification tests"""
    tester = TechBlogAPITester()
    
    # Run focused RLS tests instead of all tests
    success = tester.run_focused_rls_tests()
    
    # Exit with appropriate code
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()
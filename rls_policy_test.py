#!/usr/bin/env python3
"""
Focused RLS Policy Testing for Supabase Integration
Tests the specific endpoints that were previously failing due to RLS policy violations
"""

import requests
import json
import sys
import os
from datetime import datetime
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://hackcode-blog.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

class RLSPolicyTester:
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
    
    def test_contact_form_submission(self):
        """Test POST /api/posts with path=contacts - Should now work after RLS policy fix"""
        print("\n🔍 Testing Contact Form Submission (Previously Failing)...")
        try:
            contact_data = {
                "path": "contacts",
                "name": "Sarah Johnson",
                "email": "sarah.johnson@techblog.com",
                "subject": "RLS Policy Test - Contact Form",
                "message": "Testing contact form submission after RLS policy fixes. This should now work for anonymous users."
            }
            
            response = self.session.post(
                f"{API_BASE}/posts",
                json=contact_data,
                headers={'Content-Type': 'application/json'}
            )
            
            print(f"Response Status: {response.status_code}")
            print(f"Response Body: {response.text}")
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') == True:
                    self.log_test(
                        "Contact Form Submission (RLS Fix)", 
                        True, 
                        "✅ Contact form submission now works! RLS policy fix successful.",
                        {'contact_id': data.get('data', {}).get('id'), 'response': data}
                    )
                    return True
                else:
                    self.log_test(
                        "Contact Form Submission (RLS Fix)", 
                        False, 
                        f"Unexpected response format: {data}"
                    )
            else:
                error_text = response.text
                if "row-level security policy" in error_text.lower():
                    self.log_test(
                        "Contact Form Submission (RLS Fix)", 
                        False, 
                        f"❌ RLS policy violation still exists: {error_text}"
                    )
                else:
                    self.log_test(
                        "Contact Form Submission (RLS Fix)", 
                        False, 
                        f"HTTP {response.status_code}: {error_text}"
                    )
                    
        except Exception as e:
            self.log_test("Contact Form Submission (RLS Fix)", False, f"Exception: {str(e)}")
        
        return False
    
    def test_view_count_increment(self):
        """Test view count increment when fetching single post by slug"""
        print("\n🔍 Testing View Count Increment (Previously Failing)...")
        try:
            slug = "welcome-to-tech-blog-platform"
            
            # First, get the current view count
            response1 = self.session.get(f"{API_BASE}/posts?slug={slug}")
            if response1.status_code != 200:
                self.log_test("View Count Increment", False, f"Failed to fetch initial post: {response1.status_code}")
                return False
            
            initial_data = response1.json()
            initial_view_count = initial_data.get('viewCount', 0)
            print(f"Initial view count: {initial_view_count}")
            
            # Wait a moment and fetch again to trigger view count increment
            import time
            time.sleep(1)
            
            response2 = self.session.get(f"{API_BASE}/posts?slug={slug}")
            if response2.status_code != 200:
                self.log_test("View Count Increment", False, f"Failed to fetch post second time: {response2.status_code}")
                return False
            
            updated_data = response2.json()
            updated_view_count = updated_data.get('viewCount', 0)
            print(f"Updated view count: {updated_view_count}")
            
            if updated_view_count > initial_view_count:
                self.log_test(
                    "View Count Increment (RLS Fix)", 
                    True, 
                    f"✅ View count incremented from {initial_view_count} to {updated_view_count}! RLS policy fix successful.",
                    {'initial_count': initial_view_count, 'updated_count': updated_view_count}
                )
                return True
            else:
                self.log_test(
                    "View Count Increment (RLS Fix)", 
                    False, 
                    f"❌ View count did not increment. Still at {updated_view_count}. RLS policy may still be blocking updates."
                )
                
        except Exception as e:
            self.log_test("View Count Increment (RLS Fix)", False, f"Exception: {str(e)}")
        
        return False
    
    def test_multiple_view_count_increments(self):
        """Test multiple view count increments to ensure consistency"""
        print("\n🔍 Testing Multiple View Count Increments...")
        try:
            slug = "welcome-to-tech-blog-platform"
            view_counts = []
            
            # Make 3 requests and track view counts
            for i in range(3):
                response = self.session.get(f"{API_BASE}/posts?slug={slug}")
                if response.status_code == 200:
                    data = response.json()
                    view_count = data.get('viewCount', 0)
                    view_counts.append(view_count)
                    print(f"Request {i+1}: View count = {view_count}")
                    import time
                    time.sleep(0.5)  # Small delay between requests
                else:
                    self.log_test("Multiple View Count Increments", False, f"Request {i+1} failed: {response.status_code}")
                    return False
            
            # Check if view counts are incrementing
            if len(view_counts) == 3:
                if view_counts[2] > view_counts[0]:
                    increment_amount = view_counts[2] - view_counts[0]
                    self.log_test(
                        "Multiple View Count Increments", 
                        True, 
                        f"✅ View count incremented by {increment_amount} over 3 requests ({view_counts[0]} → {view_counts[2]})",
                        {'view_counts': view_counts}
                    )
                    return True
                else:
                    self.log_test(
                        "Multiple View Count Increments", 
                        False, 
                        f"❌ View count not incrementing consistently: {view_counts}"
                    )
            
        except Exception as e:
            self.log_test("Multiple View Count Increments", False, f"Exception: {str(e)}")
        
        return False
    
    def test_existing_endpoints_still_working(self):
        """Verify that existing functionality still works after RLS policy changes"""
        print("\n🔍 Testing Existing Endpoints Still Work...")
        
        tests_passed = 0
        total_tests = 0
        
        # Test GET all posts
        try:
            total_tests += 1
            response = self.session.get(f"{API_BASE}/posts")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    tests_passed += 1
                    print(f"✅ GET /api/posts: {len(data)} posts fetched")
                else:
                    print(f"❌ GET /api/posts: Expected list, got {type(data)}")
            else:
                print(f"❌ GET /api/posts: HTTP {response.status_code}")
        except Exception as e:
            print(f"❌ GET /api/posts: Exception {str(e)}")
        
        # Test GET posts by category
        try:
            total_tests += 1
            response = self.session.get(f"{API_BASE}/posts?category=Coding")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    tests_passed += 1
                    print(f"✅ GET /api/posts?category=Coding: {len(data)} posts fetched")
                else:
                    print(f"❌ GET /api/posts?category=Coding: Expected list, got {type(data)}")
            else:
                print(f"❌ GET /api/posts?category=Coding: HTTP {response.status_code}")
        except Exception as e:
            print(f"❌ GET /api/posts?category=Coding: Exception {str(e)}")
        
        # Test GET featured posts
        try:
            total_tests += 1
            response = self.session.get(f"{API_BASE}/posts?featured=true")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    tests_passed += 1
                    print(f"✅ GET /api/posts?featured=true: {len(data)} posts fetched")
                else:
                    print(f"❌ GET /api/posts?featured=true: Expected list, got {type(data)}")
            else:
                print(f"❌ GET /api/posts?featured=true: HTTP {response.status_code}")
        except Exception as e:
            print(f"❌ GET /api/posts?featured=true: Exception {str(e)}")
        
        success = tests_passed == total_tests
        self.log_test(
            "Existing Endpoints Verification", 
            success, 
            f"{'✅' if success else '❌'} {tests_passed}/{total_tests} existing endpoints still working",
            {'passed': tests_passed, 'total': total_tests}
        )
        
        return success
    
    def run_focused_tests(self):
        """Run focused tests for RLS policy fixes"""
        print("=" * 80)
        print("SUPABASE RLS POLICY FIX TESTING")
        print("=" * 80)
        print(f"Testing API Base URL: {API_BASE}")
        print()
        print("Focus: Testing previously failing endpoints after RLS policy fixes")
        print("- Contact form submission (anonymous users)")
        print("- View count increment (anonymous users)")
        print("- Verify existing functionality still works")
        print()
        
        # Run focused tests
        contact_success = self.test_contact_form_submission()
        view_count_success = self.test_view_count_increment()
        multiple_view_success = self.test_multiple_view_count_increments()
        existing_success = self.test_existing_endpoints_still_working()
        
        # Print summary
        print()
        print("=" * 80)
        print("RLS POLICY FIX TEST SUMMARY")
        print("=" * 80)
        
        total_tests = len(self.test_results)
        passed_tests = len([t for t in self.test_results if t['success']])
        failed_tests = len(self.failed_tests)
        
        print(f"Total Tests: {total_tests}")
        print(f"Passed: {passed_tests}")
        print(f"Failed: {failed_tests}")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        print()
        print("🎯 KEY RESULTS:")
        print(f"  Contact Form Fix: {'✅ WORKING' if contact_success else '❌ STILL FAILING'}")
        print(f"  View Count Fix: {'✅ WORKING' if view_count_success else '❌ STILL FAILING'}")
        print(f"  Existing Endpoints: {'✅ WORKING' if existing_success else '❌ BROKEN'}")
        
        if self.failed_tests:
            print()
            print("❌ Failed Tests:")
            for test in self.failed_tests:
                print(f"  - {test}")
        
        print()
        print("📋 Detailed Results:")
        for result in self.test_results:
            status = "✅" if result['success'] else "❌"
            print(f"  {status} {result['test']}: {result['message']}")
        
        # Determine overall success
        critical_fixes_working = contact_success and view_count_success
        
        print()
        if critical_fixes_working:
            print("🎉 SUCCESS: RLS policy fixes are working! Both critical issues resolved.")
        else:
            print("⚠️  ISSUES REMAIN: Some RLS policy fixes may not be working correctly.")
        
        return critical_fixes_working and existing_success

def main():
    """Main test execution"""
    tester = RLSPolicyTester()
    success = tester.run_focused_tests()
    
    # Exit with appropriate code
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()
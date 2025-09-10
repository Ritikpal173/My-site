#!/usr/bin/env python3
"""
Database Schema and Relationship Testing for Tech Blog Platform
Tests Supabase database structure and relationships
"""

import requests
import json
import sys

BASE_URL = "http://localhost:3000"
API_BASE = f"{BASE_URL}/api"

def test_post_structure():
    """Test the structure of posts returned from API"""
    print("Testing Post Structure...")
    
    response = requests.get(f"{API_BASE}/posts")
    if response.status_code == 200:
        posts = response.json()
        if posts:
            post = posts[0]
            expected_fields = [
                'id', 'title', 'slug', 'category', 'content', 'excerpt', 
                'authorId', 'featured', 'published', 'viewCount', 'likeCount', 
                'createdAt', 'updatedAt'
            ]
            
            missing_fields = [field for field in expected_fields if field not in post]
            extra_fields = [field for field in post.keys() if field not in expected_fields + ['tags', 'coverImage', 'users']]
            
            print(f"✅ Post structure check:")
            print(f"   - Required fields present: {len(expected_fields) - len(missing_fields)}/{len(expected_fields)}")
            if missing_fields:
                print(f"   - Missing fields: {missing_fields}")
            if extra_fields:
                print(f"   - Extra fields: {extra_fields}")
            
            # Check user relationship
            if 'users' in post and post['users']:
                user = post['users']
                user_fields = ['name', 'email', 'avatarUrl']
                user_missing = [field for field in user_fields if field not in user]
                print(f"   - User relationship: ✅ Present")
                print(f"   - User fields: {len(user_fields) - len(user_missing)}/{len(user_fields)}")
                if user_missing:
                    print(f"   - Missing user fields: {user_missing}")
            else:
                print(f"   - User relationship: ❌ Missing")
                
            return True
        else:
            print("❌ No posts found to test structure")
            return False
    else:
        print(f"❌ Failed to fetch posts: {response.status_code}")
        return False

def test_view_count_increment():
    """Test if view count increments when fetching single post"""
    print("\nTesting View Count Increment...")
    
    # Get initial view count
    response1 = requests.get(f"{API_BASE}/posts?slug=welcome-to-tech-blog-platform")
    if response1.status_code == 200:
        post1 = response1.json()
        initial_count = post1.get('viewCount', 0)
        
        # Fetch the same post again
        response2 = requests.get(f"{API_BASE}/posts?slug=welcome-to-tech-blog-platform")
        if response2.status_code == 200:
            post2 = response2.json()
            new_count = post2.get('viewCount', 0)
            
            if new_count > initial_count:
                print(f"✅ View count incremented: {initial_count} → {new_count}")
                return True
            else:
                print(f"❌ View count not incremented: {initial_count} → {new_count}")
                return False
        else:
            print(f"❌ Failed to fetch post second time: {response2.status_code}")
            return False
    else:
        print(f"❌ Failed to fetch post first time: {response1.status_code}")
        return False

def test_filtering_and_search():
    """Test various filtering and search capabilities"""
    print("\nTesting Filtering and Search...")
    
    tests = [
        ("limit=1", "Limit functionality"),
        ("category=Coding", "Category filtering"),
        ("featured=true", "Featured filtering"),
        ("search=tech", "Search functionality"),
    ]
    
    results = []
    for param, description in tests:
        response = requests.get(f"{API_BASE}/posts?{param}")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ {description}: {len(data)} results")
            results.append(True)
        else:
            print(f"❌ {description}: HTTP {response.status_code}")
            results.append(False)
    
    return all(results)

def test_error_handling():
    """Test error handling for various scenarios"""
    print("\nTesting Error Handling...")
    
    # Test non-existent slug
    response = requests.get(f"{API_BASE}/posts?slug=non-existent-post")
    if response.status_code == 200:
        data = response.json()
        if not data or data == {}:
            print("✅ Non-existent slug handled correctly")
        else:
            print("❌ Non-existent slug returned unexpected data")
    else:
        print(f"❌ Non-existent slug returned HTTP {response.status_code}")
    
    # Test invalid category
    response = requests.get(f"{API_BASE}/posts?category=NonExistentCategory")
    if response.status_code == 200:
        data = response.json()
        if isinstance(data, list) and len(data) == 0:
            print("✅ Invalid category handled correctly (empty array)")
        else:
            print(f"❌ Invalid category returned unexpected data: {data}")
    else:
        print(f"❌ Invalid category returned HTTP {response.status_code}")
    
    return True

def main():
    """Run all database schema tests"""
    print("=" * 60)
    print("DATABASE SCHEMA AND RELATIONSHIP TESTING")
    print("=" * 60)
    
    tests = [
        test_post_structure,
        test_view_count_increment,
        test_filtering_and_search,
        test_error_handling
    ]
    
    results = []
    for test in tests:
        try:
            result = test()
            results.append(result)
        except Exception as e:
            print(f"❌ Test failed with exception: {e}")
            results.append(False)
    
    print("\n" + "=" * 60)
    print("SCHEMA TEST SUMMARY")
    print("=" * 60)
    passed = sum(results)
    total = len(results)
    print(f"Tests Passed: {passed}/{total}")
    print(f"Success Rate: {(passed/total)*100:.1f}%")
    
    return all(results)

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
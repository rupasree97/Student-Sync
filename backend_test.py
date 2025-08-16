import requests
import sys
import json
from datetime import datetime

class StudentCoworkingAPITester:
    def __init__(self, base_url="https://colab-connect.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.created_students = []  # Track created students for cleanup

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test health check endpoint"""
        return self.run_test("Health Check", "GET", "api/health", 200)

    def test_create_student(self, student_data):
        """Test student creation"""
        success, response = self.run_test(
            f"Create Student - {student_data['name']}", 
            "POST", 
            "api/students", 
            200, 
            data=student_data
        )
        if success and 'student' in response:
            student_id = response['student'].get('student_id')
            if student_id:
                self.created_students.append(student_id)
                return student_id
        return None

    def test_get_all_students(self):
        """Test getting all students"""
        return self.run_test("Get All Students", "GET", "api/students", 200)

    def test_get_student(self, student_id):
        """Test getting a specific student"""
        return self.run_test(
            f"Get Student {student_id}", 
            "GET", 
            f"api/students/{student_id}", 
            200
        )

    def test_update_student(self, student_id, update_data):
        """Test updating a student"""
        return self.run_test(
            f"Update Student {student_id}", 
            "PUT", 
            f"api/students/{student_id}", 
            200, 
            data=update_data
        )

    def test_find_matches(self, student_id):
        """Test finding matches for a student"""
        return self.run_test(
            f"Find Matches for {student_id}", 
            "POST", 
            "api/matches", 
            200, 
            data={"student_id": student_id, "limit": 5}
        )

    def test_delete_student(self, student_id):
        """Test deleting a student"""
        return self.run_test(
            f"Delete Student {student_id}", 
            "DELETE", 
            f"api/students/{student_id}", 
            200
        )

    def create_sample_students(self):
        """Create sample students for testing"""
        students = [
            {
                "name": "Alice Johnson",
                "email": f"alice_{datetime.now().strftime('%H%M%S')}@example.com",
                "bio": "CS student interested in full-stack development",
                "skills": ["React", "Python", "UI/UX Design"],
                "interests": ["Web Development", "Fintech", "AI/Machine Learning"],
                "working_style": {
                    "preferred_location": "hybrid",
                    "preferred_time": "afternoon",
                    "project_type": "medium-term"
                },
                "personality_scores": {
                    "introvert_extrovert": 4,
                    "leader_collaborator": 3,
                    "structured_flexible": 2,
                    "analytical_creative": 4,
                    "competitive_cooperative": 2
                },
                "availability": ["Monday", "Wednesday", "Friday"]
            },
            {
                "name": "Bob Smith",
                "email": f"bob_{datetime.now().strftime('%H%M%S')}@example.com",
                "bio": "Data science enthusiast with strong analytical skills",
                "skills": ["Python", "Machine Learning", "Data Analysis", "SQL"],
                "interests": ["AI/Machine Learning", "Data Science", "Healthcare Tech"],
                "working_style": {
                    "preferred_location": "remote",
                    "preferred_time": "morning",
                    "project_type": "long-term"
                },
                "personality_scores": {
                    "introvert_extrovert": 2,
                    "leader_collaborator": 4,
                    "structured_flexible": 4,
                    "analytical_creative": 1,
                    "competitive_cooperative": 3
                },
                "availability": ["Tuesday", "Thursday", "Saturday"]
            },
            {
                "name": "Carol Davis",
                "email": f"carol_{datetime.now().strftime('%H%M%S')}@example.com",
                "bio": "Creative designer passionate about user experience",
                "skills": ["UI/UX Design", "JavaScript", "React", "Figma"],
                "interests": ["Web Development", "E-commerce", "Social Impact"],
                "working_style": {
                    "preferred_location": "in-person",
                    "preferred_time": "flexible",
                    "project_type": "short-term"
                },
                "personality_scores": {
                    "introvert_extrovert": 5,
                    "leader_collaborator": 2,
                    "structured_flexible": 1,
                    "analytical_creative": 5,
                    "competitive_cooperative": 1
                },
                "availability": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
            }
        ]
        
        created_ids = []
        for student in students:
            student_id = self.test_create_student(student)
            if student_id:
                created_ids.append(student_id)
        
        return created_ids

def main():
    print("🚀 Starting Student Co-working Space API Tests")
    print("=" * 60)
    
    tester = StudentCoworkingAPITester()
    
    # Test 1: Health Check
    print("\n📋 PHASE 1: Health Check")
    health_success, _ = tester.test_health_check()
    if not health_success:
        print("❌ Health check failed - API may be down")
        return 1
    
    # Test 2: Create Sample Students
    print("\n📋 PHASE 2: Student Registration")
    student_ids = tester.create_sample_students()
    if len(student_ids) == 0:
        print("❌ No students created - stopping tests")
        return 1
    
    print(f"✅ Created {len(student_ids)} students: {student_ids}")
    
    # Test 3: Get All Students
    print("\n📋 PHASE 3: Retrieve Students")
    get_all_success, all_students_data = tester.test_get_all_students()
    if get_all_success and 'students' in all_students_data:
        print(f"✅ Retrieved {len(all_students_data['students'])} students from database")
    
    # Test 4: Get Individual Students
    for student_id in student_ids[:2]:  # Test first 2 students
        tester.test_get_student(student_id)
    
    # Test 5: Update Student
    print("\n📋 PHASE 4: Update Student")
    if student_ids:
        update_data = {
            "bio": "Updated bio - now interested in blockchain development",
            "skills": ["React", "Python", "Blockchain", "Smart Contracts"]
        }
        tester.test_update_student(student_ids[0], update_data)
    
    # Test 6: Find Matches (Core Feature)
    print("\n📋 PHASE 5: Smart Matching Algorithm")
    if len(student_ids) >= 2:
        for i, student_id in enumerate(student_ids[:2]):
            success, match_data = tester.test_find_matches(student_id)
            if success and 'matches' in match_data:
                matches = match_data['matches']
                print(f"   Found {len(matches)} matches for student {i+1}")
                for j, match in enumerate(matches[:2]):  # Show top 2 matches
                    score = match.get('compatibility_score', 0)
                    reasons = match.get('compatibility_reasons', [])
                    student_name = match.get('student', {}).get('name', 'Unknown')
                    print(f"     Match {j+1}: {student_name} ({score}% compatibility)")
                    for reason in reasons[:2]:
                        print(f"       - {reason}")
    
    # Test 7: Error Handling
    print("\n📋 PHASE 6: Error Handling")
    # Test with non-existent student
    tester.run_test("Get Non-existent Student", "GET", "api/students/non-existent-id", 404)
    tester.run_test("Find Matches for Non-existent Student", "POST", "api/matches", 404, 
                   data={"student_id": "non-existent-id"})
    
    # Test with invalid data
    invalid_student = {"name": "Test", "email": "invalid-email"}  # Missing required fields
    tester.run_test("Create Invalid Student", "POST", "api/students", 422, data=invalid_student)
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 FINAL RESULTS")
    print(f"Tests Run: {tester.tests_run}")
    print(f"Tests Passed: {tester.tests_passed}")
    print(f"Success Rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed! Backend API is working correctly.")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed. Check the issues above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())
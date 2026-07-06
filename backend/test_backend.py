import unittest
from main import (
    create_student_profile,
    add_student_to_db,
    check_eligibility,
    students_list,
    students_db,
    serialize_student_for_json
)

class TestInternManagerCore(unittest.TestCase):
    
    def setUp(self):
        # Clear database lists/dicts before each test to run tests in isolation
        students_list.clear()
        students_db.clear()

    def test_create_student_profile_and_duplicate_skills(self):
        # 1. Test profile creation and fixed ID tuple
        # 2. Test unique skills set logic (duplicate "Python" should be removed)
        profile = create_student_profile(
            student_id_val=110,
            name="Test Student",
            cgpa=8.2,
            role="QA Automation",
            projects=["Test Suite Alpha", "  "],  # Should clean empty project
            skills_list=["Python", "git", "Python", "Git", "  "] # duplicates, case variations, spaces
        )
        
        # Verify student ID is stored as a tuple
        self.assertIsInstance(profile["student_id"], tuple)
        self.assertEqual(profile["student_id"], (110,))
        
        # Verify set type for skills and automatic duplicate removal
        self.assertIsInstance(profile["skills"], set)
        
        # Skill set should be {"Python", "git", "Git"} (values case-preserved but duplicates removed)
        self.assertEqual(len(profile["skills"]), 3)
        self.assertIn("Python", profile["skills"])
        self.assertIn("Git", profile["skills"])
        self.assertIn("git", profile["skills"])
        
        # Check projects cleaned
        self.assertEqual(profile["projects"], ["Test Suite Alpha"])

    def test_add_student_to_db(self):
        profile = create_student_profile(111, "Aria Stark", 9.5, "Assassin", ["List Project"], ["Swift", "Python"])
        add_student_to_db(profile)
        
        # Check adding to students_list
        self.assertEqual(len(students_list), 1)
        self.assertEqual(students_list[0]["name"], "Aria Stark")
        
        # Check adding to nested dict students_db
        self.assertEqual(len(students_db), 1)
        self.assertIn((111,), students_db)
        self.assertEqual(students_db[(111,)]["role"], "Assassin")

    def test_eligibility_conditions(self):
        # Condition A: Eligible (CGPA >= 7.0 and has Python)
        student_eligible = create_student_profile(
            120, "Eligible Student", 7.0, "Dev", ["P1"], ["Python", "JavaScript"]
        )
        self.assertTrue(check_eligibility(student_eligible))

        # Condition B: Ineligible (CGPA < 7.0, has Python)
        student_low_cgpa = create_student_profile(
            121, "Low CGPA Student", 6.9, "Dev", ["P1"], ["python", "JavaScript"]
        )
        self.assertFalse(check_eligibility(student_low_cgpa))

        # Condition C: Ineligible (CGPA >= 7.0, lacks Python)
        student_no_python = create_student_profile(
            122, "No Python Student", 8.0, "Dev", ["P1"], ["Java", "JavaScript"]
        )
        self.assertFalse(check_eligibility(student_no_python))

    def test_serialize_student_for_json(self):
        profile = create_student_profile(130, "Bob", 7.5, "Intern", ["Proj"], ["Python"])
        serialized = serialize_student_for_json(profile)
        
        # Set and tuple must be lists in serialized JSON-compatible dict
        self.assertEqual(serialized["student_id"], [130])
        self.assertEqual(serialized["skills"], ["Python"])
        self.assertTrue(serialized["is_eligible"])

if __name__ == '__main__':
    unittest.main()

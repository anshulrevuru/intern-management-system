import sys
import os
import json
sys.path.append(os.path.abspath('backend'))
from main import students_list, get_challenges_stats, export_json_database, search_student

def print_separator(title):
    print(f"\n{'=' * 50}")
    print(f" {title} ")
    print(f"{'=' * 50}")

def run_tasks():
    stats = get_challenges_stats()
    
    print_separator("Task 1: Count Total Students")
    print(f"Total registered students: {stats['total_students']}")
    
    print_separator("Task 2: Find the Topper (Highest CGPA)")
    topper = stats['topper']
    if topper:
        print(f"Topper Name : {topper['name']}")
        print(f"CGPA        : {topper['cgpa']}")
        print(f"Role        : {topper['role']}")
        print(f"Skills      : {', '.join(topper['skills'])}")
    else:
        print("No students found.")
        
    print_separator("Task 3: Display All Unique Skills Across Students")
    skills = stats['unique_skills']
    print(f"Total unique skills: {len(skills)}")
    print(f"Skills pool: {', '.join(skills)}")
    
    print_separator("Task 4: Search Student by Name ('Priya')")
    search_results = search_student("Priya")
    if search_results:
        for s in search_results:
            print(f"- Found: {s['name']} (ID: {s['student_id'][0]}) | CGPA: {s['cgpa']} | Eligible: {s['is_eligible']}")
    else:
        print("No student found with that name.")
        
    print_separator("Task 5: Convert Data into JSON-like Structure")
    json_data = export_json_database()
    print("Exporting Nested Dictionary to JSON format...")
    print(json.dumps(json_data['nested_dictionary'], indent=4))
    print("\n--- Tasks Completed Successfully! ---")

if __name__ == '__main__':
    run_tasks()

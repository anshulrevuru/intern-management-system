from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Tuple, Set, Dict, Any, Optional

app = FastAPI(title="Intern Placement Readiness API")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the actual frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Python Core Data Structures & Models ---

# In-Memory Database variables
# 1. List -> Store multiple students (list of dictionaries)
students_list: List[Dict[str, Any]] = []

# 2. Nested Dictionary -> Student database mapping student ID to profile
# We map student_id (the tuple) to the student profile dictionary.
students_db: Dict[Tuple[int, ...], Dict[str, Any]] = {}


class StudentCreate(BaseModel):
    student_id: int = Field(..., description="Unique ID for the student")
    name: str = Field(..., description="Student's name")
    cgpa: float = Field(..., description="CGPA (out of 10)")
    role: str = Field(..., description="Preferred internship role")
    projects: List[str] = Field(default_factory=list, description="List of projects")
    skills: List[str] = Field(default_factory=list, description="List of skills (duplicates allowed on input, cleaned internally)")


# --- Helper Functions ---

def create_student_profile(
    student_id_val: int,
    name: str,
    cgpa: float,
    role: str,
    projects: List[str],
    skills_list: List[str]
) -> Dict[str, Any]:
    """
    Creates a student profile dictionary.
    Uses:
      - Tuple for student_id (fixed student ID).
      - Set for unique skills (removes duplicates automatically).
      - Dictionary for student profile.
    """
    # Fix the Student ID as a Tuple (Requirement: Tuple -> Fixed Student ID)
    # We store it as a single-element tuple: (student_id_val,)
    fixed_id: Tuple[int, ...] = (student_id_val,)
    
    # Store skills in a Set (Requirement: Set -> Unique skills, Remove duplicates automatically)
    # Strip whitespace and normalize case of skills if needed, but preserve original text format.
    cleaned_skills: Set[str] = {skill.strip() for skill in skills_list if skill.strip()}
    
    # Clean projects list
    cleaned_projects: List[str] = [proj.strip() for proj in projects if proj.strip()]
    
    # Create profile dictionary (Requirement: Dictionary -> Student profile)
    profile = {
        "student_id": fixed_id,
        "name": name.strip(),
        "cgpa": cgpa,
        "role": role.strip(),
        "projects": cleaned_projects,
        "skills": cleaned_skills
    }
    return profile


def add_student_to_db(profile: Dict[str, Any]) -> None:
    """
    Appends student dictionary to the main students list and nested database.
    Uses:
      - List (students_list)
      - Nested Dictionary (students_db)
    """
    # Add to List (Requirement: List -> Store multiple students)
    students_list.append(profile)
    
    # Add to Nested Dictionary (Requirement: Nested Dictionary -> Student database)
    student_id_tuple = profile["student_id"]
    students_db[student_id_tuple] = profile


def check_eligibility(profile: Dict[str, Any]) -> bool:
    """
    Checks placement eligibility based on conditions:
      - CGPA >= 7.0
      - Must have "Python" skill (case-insensitive)
    Uses:
      - Conditions
    """
    cgpa = profile["cgpa"]
    skills = profile["skills"]
    
    # Check if "Python" is in skills set (case-insensitive)
    has_python = any(skill.lower() == "python" for skill in skills)
    
    # Eligibility check condition (Requirement: Conditions -> Eligibility check)
    if cgpa >= 7.0 and has_python:
        return True
    return False


def serialize_student_for_json(profile: Dict[str, Any]) -> Dict[str, Any]:
    """
    Converts student profile (which contains tuples and sets) into a JSON-compatible dict.
    - Tuple is converted to list (or its first element if preferred, but we'll show the tuple values as a list).
    - Set is converted to list (sorted).
    """
    return {
        "student_id": list(profile["student_id"]),  # JSON doesn't support tuples natively
        "name": profile["name"],
        "cgpa": profile["cgpa"],
        "role": profile["role"],
        "projects": profile["projects"],
        "skills": sorted(list(profile["skills"])),  # JSON doesn't support sets natively
        "is_eligible": check_eligibility(profile)
    }


# Seed some initial data for demonstration purposes
seed_students = [
    (101, "Aarav Mehta", 8.5, "Backend Engineer", ["E-commerce API", "Task Tracker"], ["Python", "SQL", "Flask", "Python"]),  # Python duplicate
    (102, "Ishita Sharma", 9.2, "Data Scientist", ["Customer Segmentation", "Sales Forecast"], ["Python", "Pandas", "scikit-learn", "Git"]),
    (103, "Rohan Das", 6.8, "Frontend Developer", ["Portfolio Website", "Weather App"], ["JavaScript", "HTML", "CSS", "React", "Python"]),  # CGPA < 7, has Python
    (104, "Karan Singh", 7.5, "Cloud Engineer", ["AWS Deployment", "CI/CD Pipeline"], ["AWS", "Docker", "Bash", "Git"]),  # CGPA >= 7, no Python
    (105, "Priya Nair", 7.1, "ML Engineer", ["Image Classifier"], ["Python", "TensorFlow", "Git", "Python"])
]

for sid, name, cgpa, role, projs, skills in seed_students:
    prof = create_student_profile(sid, name, cgpa, role, projs, skills)
    add_student_to_db(prof)


# --- REST API Endpoints ---

@app.get("/api/students")
def get_students():
    """
    Retrieves all student profiles and converts them to JSON format.
    Uses:
      - Loops to process and format each student.
    """
    # Requirement: Loops -> Display data (we map the list via loop or list comprehension)
    return [serialize_student_for_json(student) for student in students_list]


@app.post("/api/students")
def add_student(student: StudentCreate):
    # Check if student ID already exists
    student_id_tuple = (student.student_id,)
    if student_id_tuple in students_db:
        raise HTTPException(status_code=400, detail=f"Student ID {student.student_id} already exists.")
    
    # Create profile
    profile = create_student_profile(
        student.student_id,
        student.name,
        student.cgpa,
        student.role,
        student.projects,
        student.skills
    )
    
    # Add to DB
    add_student_to_db(profile)
    
    return serialize_student_for_json(profile)


@app.get("/api/challenges/stats")
def get_challenges_stats():
    """
    Solves the first 3 challenges:
      1. Count total students
      2. Find the topper (highest CGPA)
      3. Display all unique skills across students
    """
    # Challenge 1: Count total students
    total_students = len(students_list)
    
    # Challenge 2: Find the topper (highest CGPA)
    # Loop to find the highest CGPA student (Requirement: Loops -> Find Topper)
    topper = None
    if students_list:
        max_cgpa = -1.0
        for student in students_list:
            if student["cgpa"] > max_cgpa:
                max_cgpa = student["cgpa"]
                topper = student
                
    serialized_topper = serialize_student_for_json(topper) if topper else None
    
    # Challenge 3: Display all unique skills across students
    # Loop over students and accumulate unique skills in a set (Requirement: Set -> Unique skills)
    all_skills: Set[str] = set()
    for student in students_list:
        # union of sets
        all_skills.update(student["skills"])
        
    return {
        "total_students": total_students,
        "topper": serialized_topper,
        "unique_skills": sorted(list(all_skills))
    }


@app.get("/api/challenges/search")
def search_student(name: str):
    """
    Challenge 4: Search student by name (case-insensitive, partial match).
    Uses:
      - Loops to search
    """
    results = []
    query = name.strip().lower()
    for student in students_list:
        if query in student["name"].lower():
            results.append(serialize_student_for_json(student))
    return results


@app.get("/api/challenges/export")
def export_json_database():
    """
    Challenge 5: Convert data into JSON-like structure.
    Returns the nested dictionary students_db serialized as JSON-compatible output.
    """
    # Converts the students_db nested dictionary mapping tuple IDs to profiles
    # JSON keys must be strings, so we represent the tuple key as a string (e.g. "(101,)")
    # and internal sets/tuples are serialized to lists.
    json_db = {}
    for id_tuple, profile in students_db.items():
        key_str = f"Tuple{id_tuple}"
        json_db[key_str] = serialize_student_for_json(profile)
        
    return {
        "description": "Nested Dictionary representation mapping Tuple keys to Student profiles",
        "nested_dictionary": json_db,
        "raw_list": [serialize_student_for_json(student) for student in students_list]
    }

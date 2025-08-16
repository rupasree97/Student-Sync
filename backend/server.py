from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import List, Optional, Dict
from motor.motor_asyncio import AsyncIOMotorClient
import os
from datetime import datetime
import uuid
import json

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
client = AsyncIOMotorClient(MONGO_URL)
db = client.coworking_space

# Pydantic models
class StudentProfile(BaseModel):
    name: str
    email: EmailStr
    skills: List[str]
    interests: List[str]
    working_style: Dict[str, str]  # preferred_location, preferred_time, etc.
    personality_scores: Dict[str, int]  # introvert_extrovert, leader_collaborator, etc.
    availability: List[str]  # days of week
    bio: Optional[str] = ""

class StudentUpdate(BaseModel):
    name: Optional[str] = None
    skills: Optional[List[str]] = None
    interests: Optional[List[str]] = None
    working_style: Optional[Dict[str, str]] = None
    personality_scores: Optional[Dict[str, int]] = None
    availability: Optional[List[str]] = None
    bio: Optional[str] = None

class PersonalityTest(BaseModel):
    introvert_extrovert: int  # 1-5 scale (1=introvert, 5=extrovert)
    leader_collaborator: int  # 1-5 scale (1=collaborator, 5=leader)
    structured_flexible: int  # 1-5 scale (1=structured, 5=flexible)
    analytical_creative: int  # 1-5 scale (1=analytical, 5=creative)
    competitive_cooperative: int  # 1-5 scale (1=cooperative, 5=competitive)

class MatchRequest(BaseModel):
    student_id: str
    limit: Optional[int] = 5

# Helper functions
def calculate_compatibility_score(student1: dict, student2: dict) -> dict:
    """Calculate compatibility score between two students"""
    total_score = 0
    reasons = []
    
    # Skill complementarity (30% weight)
    student1_skills = set(student1.get('skills', []))
    student2_skills = set(student2.get('skills', []))
    skill_overlap = len(student1_skills.intersection(student2_skills))
    skill_complement = len(student1_skills.union(student2_skills)) - len(student1_skills.intersection(student2_skills))
    
    skill_score = (skill_overlap * 0.3 + skill_complement * 0.7) / max(len(student1_skills.union(student2_skills)), 1)
    total_score += skill_score * 30
    
    if skill_overlap > 0:
        reasons.append(f"Shared skills: {', '.join(list(student1_skills.intersection(student2_skills))[:2])}")
    if skill_complement > 0:
        complement_skills = list(student1_skills.symmetric_difference(student2_skills))[:2]
        reasons.append(f"Complementary skills: {', '.join(complement_skills)}")
    
    # Interest overlap (25% weight)
    student1_interests = set(student1.get('interests', []))
    student2_interests = set(student2.get('interests', []))
    interest_overlap = len(student1_interests.intersection(student2_interests))
    interest_score = interest_overlap / max(len(student1_interests.union(student2_interests)), 1)
    total_score += interest_score * 25
    
    if interest_overlap > 0:
        shared_interests = list(student1_interests.intersection(student2_interests))[:2]
        reasons.append(f"Shared interests: {', '.join(shared_interests)}")
    
    # Personality compatibility (25% weight)
    p1_scores = student1.get('personality_scores', {})
    p2_scores = student2.get('personality_scores', {})
    
    personality_compatibility = 0
    personality_reasons = []
    
    # Introvert/Extrovert balance (good to have one of each or similar levels)
    ie_diff = abs(p1_scores.get('introvert_extrovert', 3) - p2_scores.get('introvert_extrovert', 3))
    if ie_diff <= 1:  # Similar levels
        personality_compatibility += 0.3
        personality_reasons.append("Similar social energy levels")
    elif ie_diff >= 3:  # Opposite but complementary
        personality_compatibility += 0.2
        personality_reasons.append("Complementary social styles")
    
    # Leader/Collaborator balance (good to have balance)
    lc_diff = abs(p1_scores.get('leader_collaborator', 3) - p2_scores.get('leader_collaborator', 3))
    if 1 <= lc_diff <= 2:  # Good balance
        personality_compatibility += 0.4
        personality_reasons.append("Balanced leadership styles")
    
    # Other personality factors
    sf_diff = abs(p1_scores.get('structured_flexible', 3) - p2_scores.get('structured_flexible', 3))
    if sf_diff <= 2:
        personality_compatibility += 0.3
        personality_reasons.append("Compatible work approaches")
    
    total_score += personality_compatibility * 25
    reasons.extend(personality_reasons)
    
    # Availability overlap (20% weight)
    student1_availability = set(student1.get('availability', []))
    student2_availability = set(student2.get('availability', []))
    availability_overlap = len(student1_availability.intersection(student2_availability))
    availability_score = availability_overlap / 7  # 7 days in a week
    total_score += availability_score * 20
    
    if availability_overlap > 0:
        shared_days = list(student1_availability.intersection(student2_availability))
        reasons.append(f"Available together: {', '.join(shared_days[:3])}")
    
    return {
        'score': round(min(total_score, 100), 1),
        'reasons': reasons[:4]  # Limit to top 4 reasons
    }

# API Routes
@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "message": "Student Co-working Space API"}

@app.post("/api/students")
async def create_student(student: StudentProfile):
    """Create a new student profile"""
    try:
        student_dict = student.dict()
        student_dict['student_id'] = str(uuid.uuid4())
        student_dict['created_at'] = datetime.utcnow()
        student_dict['updated_at'] = datetime.utcnow()
        
        # Check if email already exists
        existing = await db.students.find_one({"email": student.email})
        if existing:
            raise HTTPException(status_code=400, detail="Student with this email already exists")
        
        result = await db.students.insert_one(student_dict)
        student_dict['_id'] = str(result.inserted_id)
        
        return {"message": "Student profile created successfully", "student": student_dict}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/students")
async def get_all_students():
    """Get all student profiles"""
    try:
        students = []
        async for student in db.students.find({}):
            student['_id'] = str(student['_id'])
            students.append(student)
        return {"students": students}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/students/{student_id}")
async def get_student(student_id: str):
    """Get a specific student profile"""
    try:
        student = await db.students.find_one({"student_id": student_id})
        if not student:
            raise HTTPException(status_code=404, detail="Student not found")
        
        student['_id'] = str(student['_id'])
        return {"student": student}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.put("/api/students/{student_id}")
async def update_student(student_id: str, updates: StudentUpdate):
    """Update a student profile"""
    try:
        update_dict = {k: v for k, v in updates.dict().items() if v is not None}
        update_dict['updated_at'] = datetime.utcnow()
        
        result = await db.students.update_one(
            {"student_id": student_id},
            {"$set": update_dict}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Student not found")
        
        updated_student = await db.students.find_one({"student_id": student_id})
        updated_student['_id'] = str(updated_student['_id'])
        
        return {"message": "Student profile updated successfully", "student": updated_student}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/matches")
async def find_matches(match_request: MatchRequest):
    """Find compatible matches for a student"""
    try:
        # Get the requesting student
        requesting_student = await db.students.find_one({"student_id": match_request.student_id})
        if not requesting_student:
            raise HTTPException(status_code=404, detail="Student not found")
        
        # Get all other students
        potential_matches = []
        async for student in db.students.find({"student_id": {"$ne": match_request.student_id}}):
            compatibility = calculate_compatibility_score(requesting_student, student)
            student['_id'] = str(student['_id'])
            potential_matches.append({
                "student": student,
                "compatibility_score": compatibility['score'],
                "compatibility_reasons": compatibility['reasons']
            })
        
        # Sort by compatibility score and limit results
        potential_matches.sort(key=lambda x: x['compatibility_score'], reverse=True)
        top_matches = potential_matches[:match_request.limit]
        
        return {
            "requesting_student": requesting_student['name'],
            "matches": top_matches,
            "total_potential_matches": len(potential_matches)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/students/{student_id}")
async def delete_student(student_id: str):
    """Delete a student profile"""
    try:
        result = await db.students.delete_one({"student_id": student_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Student not found")
        
        return {"message": "Student profile deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
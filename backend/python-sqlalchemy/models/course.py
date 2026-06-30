import json
from sqlalchemy import Column, String, Text, DateTime, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from config.db import Base

class Course(Base):
    __tablename__ = "courses_sqlalchemy"
    
    id = Column(String(36), primary_key=True, index=True)
    name = Column(String(100), nullable=False, index=True)
    teacher = Column(String(50))
    classroom = Column(String(50))
    time_slots = Column(Text)
    weeks = Column(Text)
    color = Column(String(20))
    notes = Column(Text)
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp())
    updated_at = Column(TIMESTAMP)
    
    @property
    def timeSlots(self):
        if self.time_slots:
            return json.loads(self.time_slots)
        return []
    
    @timeSlots.setter
    def timeSlots(self, value):
        self.time_slots = json.dumps(value)
    
    @property
    def weeks_list(self):
        if self.weeks:
            return json.loads(self.weeks)
        return []
    
    @weeks_list.setter
    def weeks_list(self, value):
        self.weeks = json.dumps(value)
    
    assignments = relationship("Assignment", back_populates="course", cascade="all, delete-orphan")
    exams = relationship("Exam", back_populates="course", cascade="all, delete-orphan")
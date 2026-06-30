from sqlalchemy import Column, String, Text, Date, TIMESTAMP, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from config.db import Base

class Exam(Base):
    __tablename__ = "exams_sqlalchemy"
    
    id = Column(String(36), primary_key=True, index=True)
    course_id = Column(String(36), ForeignKey("courses_sqlalchemy.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(100), nullable=False)
    exam_date = Column(Date)
    location = Column(String(100))
    notes = Column(Text)
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp())
    
    course = relationship("Course", back_populates="exams")
from sqlalchemy import Column, String, Text, Date, Boolean, TIMESTAMP, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from config.db import Base

class Assignment(Base):
    __tablename__ = "assignments_sqlalchemy"
    
    id = Column(String(36), primary_key=True, index=True)
    course_id = Column(String(36), ForeignKey("courses_sqlalchemy.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(100), nullable=False)
    content = Column(Text)
    deadline = Column(Date)
    is_completed = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp())
    
    course = relationship("Course", back_populates="assignments")
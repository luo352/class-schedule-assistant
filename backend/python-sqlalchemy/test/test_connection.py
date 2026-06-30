import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from uuid import uuid4
from datetime import date
from config.db import test_connection, engine, SessionLocal, Base
from models import Course, Assignment

def run_tests():
    print('=== Test Python + SQLAlchemy ORM ===\n')

    print('1. Test DB connection...')
    connected = test_connection()
    if not connected:
        print('\n[FAIL] Connection failed, skip remaining tests')
        return

    print('\n2. Create tables...')
    try:
        Base.metadata.create_all(bind=engine)
        print('[OK] Tables created successfully')
    except Exception as e:
        print('[FAIL] Failed to create tables: %s' % str(e))
        return

    db = SessionLocal()

    print('\n3. Create test course...')
    test_id = str(uuid4())
    test_course = Course(
        id=test_id,
        name='Software Engineering',
        teacher='Prof. Li',
        classroom='E501',
        time_slots='["Wed 1-2", "Fri 3-4"]',
        weeks='[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]',
        color='#FF6B6B',
        notes='Required course'
    )
    db.add(test_course)
    db.commit()
    db.refresh(test_course)
    print('[OK] Course created, ID: %s' % test_course.id)

    print('\n4. Query all courses...')
    courses = db.query(Course).order_by(Course.created_at.desc()).all()
    for course in courses:
        print('  - %s (%s)' % (course.name, course.teacher))

    print('\n5. Query course by ID...')
    course = db.query(Course).filter(Course.id == test_id).first()
    if course:
        print('  Result: %s, %s' % (course.name, course.classroom))
    else:
        print('  Result: None')

    print('\n6. Update course...')
    if course:
        course.teacher = 'Prof. Chen'
        course.classroom = 'F602'
        db.commit()
        db.refresh(course)
        print('  Updated: %s, %s, %s' % (course.name, course.teacher, course.classroom))

    print('\n7. Add assignment...')
    assignment = Assignment(
        id=str(uuid4()),
        course_id=test_id,
        title='Software Engineering Report',
        content='Complete requirement analysis',
        deadline=date(2026, 7, 20),
        is_completed=False
    )
    db.add(assignment)
    db.commit()
    print('[OK] Assignment created')

    print('\n8. Query course with assignments...')
    course_with_assignments = db.query(Course).filter(Course.id == test_id).first()
    if course_with_assignments:
        print('  Course: %s' % course_with_assignments.name)
        print('  Assignment count: %d' % len(course_with_assignments.assignments))
        for assn in course_with_assignments.assignments:
            print('    - %s' % assn.title)

    print('\n9. Delete course (cascade delete assignments)...')
    db.delete(course_with_assignments)
    db.commit()
    print('[OK] Course deleted')

    print('\n10. Verify deletion...')
    deleted_course = db.query(Course).filter(Course.id == test_id).first()
    print('  Course after delete: %s' % deleted_course)

    db.close()
    print('\n=== All tests completed ===')

if __name__ == '__main__':
    try:
        run_tests()
    except Exception as e:
        print('\n[FAIL] Test error: %s' % str(e))
        sys.exit(1)
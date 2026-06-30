const { pool } = require('../config/db');

const createTables = async () => {
  const createCourseTable = `
    CREATE TABLE IF NOT EXISTS courses (
      id VARCHAR(36) PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      teacher VARCHAR(50),
      classroom VARCHAR(50),
      time_slots TEXT,
      weeks TEXT,
      color VARCHAR(20),
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  const createAssignmentTable = `
    CREATE TABLE IF NOT EXISTS assignments (
      id VARCHAR(36) PRIMARY KEY,
      course_id VARCHAR(36) NOT NULL,
      title VARCHAR(100) NOT NULL,
      content TEXT,
      deadline DATE,
      is_completed TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  const createExamTable = `
    CREATE TABLE IF NOT EXISTS exams (
      id VARCHAR(36) PRIMARY KEY,
      course_id VARCHAR(36) NOT NULL,
      title VARCHAR(100) NOT NULL,
      exam_date DATE,
      location VARCHAR(100),
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  try {
    await pool.query(createCourseTable);
    await pool.query(createAssignmentTable);
    await pool.query(createExamTable);
    console.log('✓ 表创建成功');
  } catch (error) {
    console.error('✗ 创建表失败:', error.message);
  }
};

const insertCourse = async (course) => {
  const query = `
    INSERT INTO courses (id, name, teacher, classroom, time_slots, weeks, color, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;
  const params = [course.id, course.name, course.teacher, course.classroom, 
                  JSON.stringify(course.timeSlots), JSON.stringify(course.weeks), 
                  course.color, course.notes];
  
  try {
    const [result] = await pool.query(query, params);
    console.log('✓ 课程插入成功，ID:', course.id);
    return result.insertId;
  } catch (error) {
    console.error('✗ 插入课程失败:', error.message);
    throw error;
  }
};

const getCourses = async () => {
  const query = 'SELECT * FROM courses ORDER BY created_at DESC';
  
  try {
    const [rows] = await pool.query(query);
    return rows.map(row => ({
      ...row,
      timeSlots: row.time_slots ? JSON.parse(row.time_slots) : [],
      weeks: row.weeks ? JSON.parse(row.weeks) : []
    }));
  } catch (error) {
    console.error('✗ 查询课程失败:', error.message);
    throw error;
  }
};

const getCourseById = async (id) => {
  const query = 'SELECT * FROM courses WHERE id = ?';
  
  try {
    const [rows] = await pool.query(query, [id]);
    if (rows.length === 0) return null;
    const row = rows[0];
    return {
      ...row,
      timeSlots: row.time_slots ? JSON.parse(row.time_slots) : [],
      weeks: row.weeks ? JSON.parse(row.weeks) : []
    };
  } catch (error) {
    console.error('✗ 查询课程失败:', error.message);
    throw error;
  }
};

const updateCourse = async (id, updates) => {
  const setClause = Object.keys(updates).map(key => {
    if (key === 'timeSlots') return 'time_slots = ?';
    if (key === 'weeks') return 'weeks = ?';
    return `${key} = ?`;
  }).join(', ');

  const values = Object.values(updates).map(value => {
    if (Array.isArray(value)) return JSON.stringify(value);
    return value;
  });
  values.push(id);

  const query = `UPDATE courses SET ${setClause} WHERE id = ?`;
  
  try {
    const [result] = await pool.query(query, values);
    console.log('✓ 课程更新成功，影响行数:', result.affectedRows);
    return result.affectedRows;
  } catch (error) {
    console.error('✗ 更新课程失败:', error.message);
    throw error;
  }
};

const deleteCourse = async (id) => {
  const query = 'DELETE FROM courses WHERE id = ?';
  
  try {
    const [result] = await pool.query(query, [id]);
    console.log('✓ 课程删除成功，影响行数:', result.affectedRows);
    return result.affectedRows;
  } catch (error) {
    console.error('✗ 删除课程失败:', error.message);
    throw error;
  }
};

const searchCourses = async (keyword) => {
  const query = 'SELECT * FROM courses WHERE name LIKE ? OR teacher LIKE ?';
  const pattern = `%${keyword}%`;
  
  try {
    const [rows] = await pool.query(query, [pattern, pattern]);
    return rows.map(row => ({
      ...row,
      timeSlots: row.time_slots ? JSON.parse(row.time_slots) : [],
      weeks: row.weeks ? JSON.parse(row.weeks) : []
    }));
  } catch (error) {
    console.error('✗ 搜索课程失败:', error.message);
    throw error;
  }
};

module.exports = {
  createTables,
  insertCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  searchCourses
};
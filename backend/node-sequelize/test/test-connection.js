const { testConnection, sequelize } = require('../config/db');
const Course = require('../models/Course');
const Assignment = require('../models/Assignment');
const Exam = require('../models/Exam');

async function runTests() {
  console.log('=== 测试 Node.js + Sequelize ORM 方案 ===\n');

  console.log('1. 测试数据库连接...');
  const connected = await testConnection();
  if (!connected) {
    console.log('\n✗ 连接失败，跳过后续测试');
    return;
  }

  console.log('\n2. 同步模型到数据库...');
  try {
    await sequelize.sync({ force: false });
    console.log('✓ 模型同步成功');
  } catch (error) {
    console.error('✗ 模型同步失败:', error.message);
    return;
  }

  console.log('\n3. 创建测试课程...');
  const testCourse = await Course.create({
    name: '大学物理',
    teacher: '王教授',
    classroom: 'C301',
    timeSlots: ['周二第1-2节', '周四第3-4节'],
    weeks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    color: '#4DC9D9',
    notes: '必修课'
  });
  console.log('✓ 课程创建成功，ID:', testCourse.id);

  console.log('\n4. 查询所有课程...');
  const courses = await Course.findAll({ order: [['created_at', 'DESC']] });
  console.log('课程列表:', JSON.stringify(courses.map(c => c.toJSON()), null, 2));

  console.log('\n5. 根据ID查询课程...');
  const course = await Course.findByPk(testCourse.id);
  console.log('查询结果:', course ? JSON.stringify(course.toJSON(), null, 2) : null);

  console.log('\n6. 更新课程信息...');
  await Course.update(
    { teacher: '赵教授', classroom: 'D402' },
    { where: { id: testCourse.id } }
  );
  const updatedCourse = await Course.findByPk(testCourse.id);
  console.log('更新后:', JSON.stringify(updatedCourse.toJSON(), null, 2));

  console.log('\n7. 添加作业到课程...');
  const assignment = await Assignment.create({
    courseId: testCourse.id,
    title: '物理实验报告',
    content: '完成力学实验数据处理',
    deadline: new Date('2026-07-15'),
    isCompleted: false
  });
  console.log('✓ 作业创建成功');

  console.log('\n8. 查询课程及关联作业...');
  const courseWithAssignments = await Course.findByPk(testCourse.id, {
    include: [Assignment]
  });
  console.log('课程及作业:', JSON.stringify(courseWithAssignments.toJSON(), null, 2));

  console.log('\n9. 删除课程（级联删除作业）...');
  await Course.destroy({ where: { id: testCourse.id } });
  console.log('✓ 课程删除成功');

  console.log('\n10. 验证删除结果...');
  const deletedCourse = await Course.findByPk(testCourse.id);
  console.log('删除后课程:', deletedCourse);

  console.log('\n=== 所有测试完成 ===');
}

runTests().catch(error => {
  console.error('\n✗ 测试过程中出现错误:', error.message);
  process.exit(1);
});
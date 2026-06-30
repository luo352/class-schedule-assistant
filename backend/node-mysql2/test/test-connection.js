const { testConnection } = require('../config/db');
const { createTables, insertCourse, getCourses, getCourseById, updateCourse, deleteCourse, searchCourses } = require('../examples/crud');

async function runTests() {
  console.log('=== 测试 Node.js + mysql2 原生驱动方案 ===\n');

  console.log('1. 测试数据库连接...');
  const connected = await testConnection();
  if (!connected) {
    console.log('\n✗ 连接失败，跳过后续测试');
    return;
  }

  console.log('\n2. 创建测试表...');
  await createTables();

  console.log('\n3. 插入测试课程...');
  const testCourse = {
    id: 'test-course-001',
    name: '高等数学',
    teacher: '张教授',
    classroom: 'A101',
    timeSlots: ['周一第1-2节', '周三第3-4节'],
    weeks: [1, 2, 3, 4, 5, 6, 7, 8],
    color: '#7B61FF',
    notes: '必修课'
  };
  await insertCourse(testCourse);

  console.log('\n4. 查询所有课程...');
  const courses = await getCourses();
  console.log('课程列表:', JSON.stringify(courses, null, 2));

  console.log('\n5. 根据ID查询课程...');
  const course = await getCourseById('test-course-001');
  console.log('查询结果:', JSON.stringify(course, null, 2));

  console.log('\n6. 更新课程信息...');
  await updateCourse('test-course-001', { teacher: '李教授', classroom: 'B202' });

  console.log('\n7. 搜索课程...');
  const searchResults = await searchCourses('数学');
  console.log('搜索结果:', JSON.stringify(searchResults, null, 2));

  console.log('\n8. 删除课程...');
  await deleteCourse('test-course-001');

  console.log('\n9. 验证删除结果...');
  const deletedCourse = await getCourseById('test-course-001');
  console.log('删除后查询:', deletedCourse);

  console.log('\n=== 所有测试完成 ===');
}

runTests().catch(error => {
  console.error('\n✗ 测试过程中出现错误:', error.message);
  process.exit(1);
});
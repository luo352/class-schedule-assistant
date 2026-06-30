import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useCourseStore } from '@/store/courseStore';
import { useExamStore } from '@/store/examStore';
import { AssignmentList } from '@/components/AssignmentList';
import { CourseForm } from '@/components/CourseForm';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { formatDate, getDaysUntilExam } from '@/utils/dateUtils';
import { ArrowLeft, Edit, Plus, Trash2 } from 'lucide-react';

export const CourseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { getCourseById, deleteCourse } = useCourseStore();
  const { exams, addExam, deleteExam } = useExamStore();

  const [isEdit, setIsEdit] = useState(false);
  const [showExamModal, setShowExamModal] = useState(false);
  const [examForm, setExamForm] = useState({
    title: '',
    examDate: '',
    location: '',
    notes: '',
  });

  const course = getCourseById(id || '');
  const courseExams = exams.filter(e => e.courseId === id);

  useEffect(() => {
    if (searchParams.get('edit') === 'true') {
      setIsEdit(true);
    }
  }, [searchParams]);

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card>
          <h2 className="text-lg font-semibold mb-2">课程不存在</h2>
          <p className="text-gray-500 mb-4">该课程可能已被删除</p>
          <Button onClick={() => navigate('/')}>返回首页</Button>
        </Card>
      </div>
    );
  }

  const handleDeleteCourse = () => {
    if (confirm(`确定要删除课程"${course.name}"吗？`)) {
      deleteCourse(course.id);
      navigate('/');
    }
  };

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    addExam({
      courseId: course.id,
      ...examForm,
    });
    setShowExamModal(false);
    setExamForm({ title: '', examDate: '', location: '', notes: '' });
  };

  if (isEdit) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-800">编辑课程</h1>
            <Button variant="ghost" onClick={() => setIsEdit(false)}>
              取消
            </Button>
          </div>
        </header>
        <div className="max-w-3xl mx-auto px-4 py-6">
          <CourseForm
            initialData={{
              name: course.name,
              teacher: course.teacher,
              classroom: course.classroom,
              timeSlots: course.timeSlots,
              weeks: course.weeks,
              notes: course.notes,
            }}
            courseId={course.id}
            isEdit
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-primary transition-colors"
          >
            <ArrowLeft size={20} />
            <span>返回</span>
          </button>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setIsEdit(true)}>
              <Edit size={16} className="mr-1" />
              编辑
            </Button>
            <Button size="sm" variant="danger" onClick={handleDeleteCourse}>
              <Trash2 size={16} />
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
        {/* 课程基本信息 */}
        <Card>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">{course.name}</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">授课教师</p>
              <p className="font-medium">{course.teacher}</p>
            </div>
            <div>
              <p className="text-gray-500">上课教室</p>
              <p className="font-medium">{course.classroom}</p>
            </div>
            <div className="col-span-2">
              <p className="text-gray-500">上课时间</p>
              <p className="font-medium">{course.timeSlots.join(', ')}</p>
            </div>
            <div className="col-span-2">
              <p className="text-gray-500">上课周次</p>
              <p className="font-medium">第 {course.weeks.join(', ')} 周</p>
            </div>
          </div>
        </Card>

        {/* 作业管理 */}
        <Card>
          <AssignmentList courseId={course.id} />
        </Card>

        {/* 考试信息 */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800">考试安排</h3>
            <Button size="sm" onClick={() => setShowExamModal(true)}>
              <Plus size={16} className="mr-1" />
              添加考试
            </Button>
          </div>

          {courseExams.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-4">暂无考试安排</p>
          ) : (
            <div className="space-y-2">
              {courseExams.map(exam => {
                const daysLeft = getDaysUntilExam(exam.examDate);
                return (
                  <div key={exam.id} className="p-3 rounded-lg border border-gray-200 bg-white">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium">{exam.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          {formatDate(exam.examDate)} | {exam.location}
                        </p>
                        {exam.notes && (
                          <p className="text-xs text-gray-500 mt-1">{exam.notes}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <div className={`text-lg font-bold ${daysLeft > 0 ? 'text-orange-500' : 'text-gray-500'}`}>
                          {daysLeft > 0 ? `${daysLeft}天` : '已结束'}
                        </div>
                        <button
                          onClick={() => deleteExam(exam.id)}
                          className="text-gray-400 hover:text-red-500 transition-colors mt-1"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* 备注 */}
        {course.notes && (
          <Card>
            <h3 className="font-semibold text-gray-800 mb-2">备注</h3>
            <p className="text-sm text-gray-600">{course.notes}</p>
          </Card>
        )}
      </div>

      {/* 添加考试模态框 */}
      <Modal isOpen={showExamModal} onClose={() => setShowExamModal(false)} title="添加考试">
        <form onSubmit={handleAddExam} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">考试名称</label>
            <input
              type="text"
              value={examForm.title}
              onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">考试日期</label>
            <input
              type="date"
              value={examForm.examDate}
              onChange={(e) => setExamForm({ ...examForm, examDate: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">考试地点</label>
            <input
              type="text"
              value={examForm.location}
              onChange={(e) => setExamForm({ ...examForm, location: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">备注</label>
            <textarea
              value={examForm.notes}
              onChange={(e) => setExamForm({ ...examForm, notes: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              rows={2}
            />
          </div>
          <Button type="submit" className="w-full">保存</Button>
        </form>
      </Modal>
    </div>
  );
};
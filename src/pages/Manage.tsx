import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCourseStore } from '@/store/courseStore';
import { CourseCard } from '@/components/CourseCard';
import { CourseForm } from '@/components/CourseForm';
import { Button } from '@/components/common/Button';
import { OCRUploader } from '@/components/OCRUploader';
import { OCRResultsPreview } from '@/components/OCRResultsPreview';
import { Plus, Trash2, Camera, Image } from 'lucide-react';
import type { RecognizedData } from '@/services/ocrService';

export const Manage: React.FC = () => {
  const navigate = useNavigate();
  const { courses, deleteCourse, loadCourses } = useCourseStore();
  const [showForm, setShowForm] = React.useState(false);
  const [showOCR, setShowOCR] = useState(false);
  const [ocrResults, setOcrResults] = useState<RecognizedData | null>(null);

  useEffect(() => {
    loadCourses();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`确定要删除课程"${name}"吗？删除后无法恢复。`)) {
      await deleteCourse(id);
    }
  };

  const handleOCRResults = (results: RecognizedData) => {
    setOcrResults(results);
  };

  const handleCloseOCR = () => {
    setOcrResults(null);
    setShowOCR(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800">课程管理</h1>
          <Button variant="ghost" onClick={() => navigate('/')}>
            返回首页
          </Button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* 添加课程按钮 */}
        <div className="mb-6 flex flex-wrap gap-3">
          <Button onClick={() => setShowForm(true)}>
            <Plus size={20} className="mr-2" />
            添加新课程
          </Button>
          <Button onClick={() => setShowOCR(true)} variant="secondary">
            <Image size={20} className="mr-2" />
            图片识别导入
          </Button>
        </div>

        {showOCR && (
          <div className="mb-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center gap-2">
                <Camera size={20} className="text-blue-500" />
                图片识别导入课程表
              </h3>
              <OCRUploader onResults={handleOCRResults} />
            </div>
          </div>
        )}

        {/* 课程列表 */}
        {showForm ? (
          <CourseForm />
        ) : courses.length === 0 && !showOCR ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <h3 className="text-lg font-medium text-gray-700 mb-2">还没有课程</h3>
            <p className="text-gray-500">点击上方按钮添加您的第一个课程</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.map(course => (
              <div key={course.id} className="bg-white rounded-lg shadow-md p-4">
                <CourseCard course={course} />
                <div className="flex gap-2 mt-3 pt-3 border-t">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => navigate(`/course/${course.id}?edit=true`)}
                    className="flex-1"
                  >
                    编辑
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDelete(course.id, course.name)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {ocrResults && <OCRResultsPreview results={ocrResults} onClose={handleCloseOCR} />}
    </div>
  );
};
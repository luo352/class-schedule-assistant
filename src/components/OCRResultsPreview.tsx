import { useState } from 'react';
import { Check, X, Edit2, Trash2, Plus, BookOpen, FileText, User, Clock } from 'lucide-react';
import type { RecognizedData, CourseTableResult } from '@/services/ocrService';
import { useCourseStore } from '@/store/courseStore';

interface OCRResultsPreviewProps {
  results: RecognizedData;
  onClose: () => void;
}

export const OCRResultsPreview = ({ results, onClose }: OCRResultsPreviewProps) => {
  const addCourse = useCourseStore((state) => state.addCourse);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [courses, setCourses] = useState<CourseTableResult[]>(results.courses || []);
  const [selectedCourses, setSelectedCourses] = useState<Set<number>>(new Set(courses.map((_, i) => i)));
  const [importStatus, setImportStatus] = useState<'idle' | 'importing' | 'success'>('idle');

  const toggleCourse = (index: number) => {
    const newSelected = new Set(selectedCourses);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedCourses(newSelected);
  };

  const selectAll = () => {
    if (selectedCourses.size === courses.length) {
      setSelectedCourses(new Set());
    } else {
      setSelectedCourses(new Set(courses.map((_, i) => i)));
    }
  };

  const updateCourse = (index: number, field: keyof CourseTableResult, value: any) => {
    const newCourses = [...courses];
    newCourses[index] = { ...newCourses[index], [field]: value };
    setCourses(newCourses);
  };

  const removeCourse = (index: number) => {
    const newCourses = courses.filter((_, i) => i !== index);
    setCourses(newCourses);
    const newSelected = new Set(selectedCourses);
    newSelected.delete(index);
    setSelectedCourses(newSelected);
  };

  const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  const handleImport = async () => {
    setImportStatus('importing');
    try {
      const coursesToImport = courses.filter((_, i) => selectedCourses.has(i));
      
      coursesToImport.forEach((course) => {
        const timeSlot = `${dayNames[course.day]}第${course.startPeriod}-${course.endPeriod}节`;
        addCourse({
          name: course.name,
          teacher: course.teacher,
          classroom: course.classroom,
          timeSlots: [timeSlot],
          weeks: Array.from({ length: 20 }, (_, i) => i + 1),
          notes: ''
        });
      });

      setImportStatus('success');
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      console.error('Import failed:', error);
      setImportStatus('idle');
    }
  };

  if (results.type !== 'course_table') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
        <div className="bg-white rounded-2xl w-full max-w-lg max-h-[80vh] flex flex-col">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="text-lg font-semibold">识别结果</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
              <X size={20} />
            </button>
          </div>
          <div className="p-6 flex-1 overflow-y-auto">
            <div className="text-center text-gray-500 mb-4">
              <FileText size={48} className="mx-auto mb-3 opacity-50" />
              <p>未识别到课程表数据</p>
              <p className="text-sm mt-2">识别到的原始文本：</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 text-sm font-mono whitespace-pre-wrap">
              {results.text || '无'}
            </div>
          </div>
          <div className="p-4 border-t">
            <button onClick={onClose} className="w-full py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors">
              关闭
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="p-4 border-b flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">识别结果预览</h2>
            <p className="text-sm text-gray-500">
              共识别到 {courses.length} 门课程，已选择 {selectedCourses.size} 门
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X size={20} />
          </button>
        </div>

        <div className="px-4 py-2 border-b flex items-center justify-between bg-gray-50">
          <button onClick={selectAll} className="text-sm text-blue-500 hover:text-blue-600">
            {selectedCourses.size === courses.length ? '取消全选' : '全选'}
          </button>
          <button
            onClick={() => {
              const newCourses = [...courses, {
                name: '新课程',
                teacher: '',
                classroom: '',
                day: 1,
                startPeriod: 1,
                endPeriod: 2,
                color: '#3B82F6'
              }];
              setCourses(newCourses);
              setSelectedCourses(new Set([...selectedCourses, courses.length]));
            }}
            className="flex items-center gap-1 text-sm text-green-500 hover:text-green-600"
          >
            <Plus size={16} />
            添加课程
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {courses.map((course, index) => (
            <div
              key={index}
              className={`p-4 rounded-xl border transition-all ${
                selectedCourses.has(index)
                  ? 'border-blue-300 bg-blue-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={selectedCourses.has(index)}
                  onChange={() => toggleCourse(index)}
                  className="mt-1 w-5 h-5 rounded border-gray-300 text-blue-500 focus:ring-blue-500"
                />
                
                <div className="flex-1 min-w-0">
                  {editingIndex === index ? (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={course.name}
                          onChange={(e) => updateCourse(index, 'name', e.target.value)}
                          className="flex-1 px-3 py-1 border rounded text-sm"
                          placeholder="课程名称"
                        />
                        <input
                          type="text"
                          value={course.teacher}
                          onChange={(e) => updateCourse(index, 'teacher', e.target.value)}
                          className="flex-1 px-3 py-1 border rounded text-sm"
                          placeholder="教师"
                        />
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={course.classroom}
                          onChange={(e) => updateCourse(index, 'classroom', e.target.value)}
                          className="flex-1 px-3 py-1 border rounded text-sm"
                          placeholder="教室"
                        />
                        <select
                          value={course.day}
                          onChange={(e) => updateCourse(index, 'day', parseInt(e.target.value))}
                          className="px-3 py-1 border rounded text-sm"
                        >
                          {dayNames.map((name, i) => (
                            <option key={i} value={i}>{name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          min="1"
                          max="12"
                          value={course.startPeriod}
                          onChange={(e) => updateCourse(index, 'startPeriod', parseInt(e.target.value))}
                          className="w-20 px-3 py-1 border rounded text-sm"
                        />
                        <span className="flex items-center text-gray-500">-</span>
                        <input
                          type="number"
                          min="1"
                          max="12"
                          value={course.endPeriod}
                          onChange={(e) => updateCourse(index, 'endPeriod', parseInt(e.target.value))}
                          className="w-20 px-3 py-1 border rounded text-sm"
                        />
                        <span className="flex items-center text-sm text-gray-500">节</span>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: course.color }}
                        />
                        <h3 className="font-medium text-gray-800 truncate">{course.name}</h3>
                      </div>
                      <div className="mt-1 grid grid-cols-2 gap-1 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <User size={12} />
                          {course.teacher || '未设置'}
                        </span>
                        <span className="flex items-center gap-1">
                          <BookOpen size={12} />
                          {course.classroom || '未设置'}
                        </span>
                        <span className="flex items-center gap-1 col-span-2">
                          <Clock size={12} />
                          {dayNames[course.day]} 第{course.startPeriod}-{course.endPeriod}节
                        </span>
                      </div>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setEditingIndex(editingIndex === index ? null : index)}
                    className="p-1.5 hover:bg-gray-200 rounded-lg text-gray-500"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => removeCourse(index)}
                    className="p-1.5 hover:bg-red-100 rounded-lg text-red-500"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleImport}
            disabled={selectedCourses.size === 0 || importStatus !== 'idle'}
            className="flex-1 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {importStatus === 'importing' ? (
              <>
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                导入中...
              </>
            ) : importStatus === 'success' ? (
              <>
                <Check size={20} />
                导入成功
              </>
            ) : (
              <>
                <Plus size={20} />
                导入选中课程 ({selectedCourses.size})
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
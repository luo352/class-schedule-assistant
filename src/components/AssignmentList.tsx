import React, { useState, useEffect } from 'react';
import { useAssignmentStore } from '@/store/assignmentStore';
import { Button } from './common/Button';
import { Modal } from './common/Modal';
import { isAssignmentOverdue, formatDate } from '@/utils/dateUtils';
import { CheckCircle, Clock, AlertCircle, Trash2, RefreshCw } from 'lucide-react';

interface AssignmentListProps {
  courseId: string;
}

export const AssignmentList: React.FC<AssignmentListProps> = ({ courseId }) => {
  const { assignments, addAssignment, toggleComplete, deleteAssignment, syncFromServer } = useAssignmentStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    deadline: '',
  });
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    syncFromServer();
  }, [courseId, syncFromServer]);

  const courseAssignments = assignments.filter(a => a.courseId === courseId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addAssignment({
      courseId,
      ...formData,
    });
    setIsModalOpen(false);
    setFormData({ title: '', content: '', deadline: '' });
  };

  const handleSync = async () => {
    setIsSyncing(true);
    await syncFromServer();
    setIsSyncing(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-800">作业列表</h3>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={handleSync} loading={isSyncing}>
            <RefreshCw size={14} className="mr-1" />
            同步
          </Button>
          <Button size="sm" onClick={() => setIsModalOpen(true)}>
            添加作业
          </Button>
        </div>
      </div>

      {courseAssignments.length === 0 ? (
        <p className="text-gray-500 text-sm text-center py-4">暂无作业</p>
      ) : (
        <div className="space-y-2">
          {courseAssignments.map(assignment => {
            const overdue = !assignment.isCompleted && isAssignmentOverdue(assignment.deadline);
            return (
              <div
                key={assignment.id}
                className={`p-3 rounded-lg border-2 flex items-start gap-3 ${
                  overdue ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'
                }`}
              >
                <button
                  onClick={() => toggleComplete(assignment.id)}
                  className={`mt-1 ${
                    assignment.isCompleted ? 'text-green-500' : 'text-gray-400'
                  }`}
                >
                  <CheckCircle size={20} />
                </button>

                <div className="flex-1">
                  <h4 className={`font-medium ${assignment.isCompleted ? 'text-gray-500 line-through' : 'text-gray-800'}`}>
                    {assignment.title}
                  </h4>
                  <p className="text-sm text-gray-600 mt-1">{assignment.content}</p>
                  <div className="flex items-center gap-2 mt-2 text-xs">
                    {overdue ? (
                      <span className="flex items-center gap-1 text-red-500">
                        <AlertCircle size={14} />
                        已逾期
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-gray-500">
                        <Clock size={14} />
                        截止: {formatDate(assignment.deadline)}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => deleteAssignment(assignment.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="添加作业">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">作业标题</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">作业内容</label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              rows={3}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">截止日期</label>
            <input
              type="date"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <Button type="submit" className="w-full">
            保存
          </Button>
        </form>
      </Modal>
    </div>
  );
};
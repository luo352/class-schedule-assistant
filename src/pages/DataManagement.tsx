import { useState } from 'react';
import { useSyncStore } from '@/store/syncStore';
import { useCourseStore } from '@/store/courseStore';
import { useAssignmentStore } from '@/store/assignmentStore';
import { useExamStore } from '@/store/examStore';

export const DataManagement = () => {
  const { syncData, downloadData, backupData, restoreData, syncStatus, backupStatus, lastSyncTime, lastBackupTime } = useSyncStore();
  const { courses } = useCourseStore();
  const { assignments } = useAssignmentStore();
  const { exams } = useExamStore();
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [message, setMessage] = useState('');

  const handleSyncAll = async () => {
    try {
      await syncData('courses', courses);
      await syncData('assignments', assignments);
      await syncData('exams', exams);
      setMessage('所有数据同步成功！');
    } catch (error) {
      setMessage('同步失败，请稍后重试');
    }
    setTimeout(() => setMessage(''), 3000);
  };

  const handleBackup = async () => {
    try {
      await backupData({
        courses,
        assignments,
        exams,
        backupTime: new Date().toISOString()
      });
      setMessage('数据备份成功！');
    } catch (error) {
      setMessage('备份失败，请稍后重试');
    }
    setTimeout(() => setMessage(''), 3000);
  };

  const handleRestore = async () => {
    try {
      const data = await restoreData();
      if (data?.courses) {
        useCourseStore.getState().setCourses(data.courses);
      }
      if (data?.assignments) {
        useAssignmentStore.getState().setAssignments(data.assignments);
      }
      if (data?.exams) {
        useExamStore.getState().setExams(data.exams);
      }
      setMessage('数据恢复成功！');
    } catch (error) {
      setMessage('恢复失败，可能没有备份数据');
    }
    setConfirmRestore(false);
    setTimeout(() => setMessage(''), 3000);
  };

  const handleDownloadCourses = async () => {
    try {
      const data = await downloadData('courses');
      if (data) {
        useCourseStore.getState().setCourses(data);
        setMessage('课程数据下载成功！');
      }
    } catch (error) {
      setMessage('下载失败，可能没有云端数据');
    }
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">数据管理</h2>
      
      {message && (
        <div className={`mb-4 p-3 rounded-lg ${message.includes('成功') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h3 className="font-semibold mb-2">课程数据</h3>
          <p className="text-sm text-gray-500">共 {courses.length} 门课程</p>
          <button
            onClick={handleDownloadCourses}
            className="mt-3 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
          >
            从云端下载
          </button>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h3 className="font-semibold mb-2">作业数据</h3>
          <p className="text-sm text-gray-500">共 {assignments.length} 项作业</p>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h3 className="font-semibold mb-2">考试数据</h3>
          <p className="text-sm text-gray-500">共 {exams.length} 场考试</p>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h3 className="font-semibold mb-2">同步状态</h3>
          <p className="text-sm text-gray-500">上次同步: {lastSyncTime ? new Date(lastSyncTime).toLocaleString() : '从未同步'}</p>
          <p className="text-sm text-gray-500">上次备份: {lastBackupTime ? new Date(lastBackupTime).toLocaleString() : '从未备份'}</p>
        </div>
      </div>

      <div className="space-y-3">
        <button
          onClick={handleSyncAll}
          disabled={syncStatus === 'syncing'}
          className="w-full px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {syncStatus === 'syncing' ? (
            <>
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              同步中...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              同步所有数据到云端
            </>
          )}
        </button>

        <button
          onClick={handleBackup}
          disabled={backupStatus === 'backingup'}
          className="w-full px-6 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {backupStatus === 'backingup' ? (
            <>
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              备份中...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              备份数据到云端
            </>
          )}
        </button>

        {confirmRestore ? (
          <div className="flex gap-3">
            <button
              onClick={handleRestore}
              className="flex-1 px-6 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
            >
              确认恢复
            </button>
            <button
              onClick={() => setConfirmRestore(false)}
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors"
            >
              取消
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmRestore(true)}
            className="w-full px-6 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
            从云端恢复数据
          </button>
        )}
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-xl">
        <h3 className="font-semibold mb-2">数据安全说明</h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• 所有数据在传输过程中使用HTTPS加密</li>
          <li>• 数据存储在云端时采用AES加密算法加密</li>
          <li>• 备份数据与主数据分离存储，确保数据安全</li>
          <li>• 建议定期备份数据，以防意外丢失</li>
        </ul>
      </div>
    </div>
  );
};
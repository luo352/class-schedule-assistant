import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useSyncStore } from '@/store/syncStore';
import { useSettingsStore } from '@/store/settingsStore';
import { put, post } from '@/utils/request';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { useToastStore } from '@/store/toastStore';
import { User, Lock, Bell, RefreshCw, Calendar, LogOut, Settings as SettingsIcon } from 'lucide-react';

export const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { getSyncStatus } = useSyncStore();
  const { settings, setCurrentWeek, setSemesterStartDate, setTotalWeeks } = useSettingsStore();
  const toastSuccess = useToastStore((state) => state.success);
  const toastError = useToastStore((state) => state.error);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [username, setUsername] = useState(user?.username || '');
  const [usernameLoading, setUsernameLoading] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentPassword || !newPassword || !confirmPassword) {
      toastError('请填写所有字段');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      toastError('两次输入的密码不一致');
      return;
    }
    
    if (newPassword.length < 6) {
      toastError('密码长度至少6位');
      return;
    }

    setPasswordLoading(true);
    try {
      await post('/api/auth/change-password', {
        currentPassword,
        newPassword
      });
      toastSuccess('密码修改成功');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      toastError(err.response?.data?.error || '修改失败');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleUpdateUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!username.trim()) {
      toastError('请输入用户名');
      return;
    }

    setUsernameLoading(true);
    try {
      const response = await put('/api/auth/me', { username: username.trim() });
      if (response.data?.token) {
        toastSuccess('用户名修改成功');
      }
    } catch (err: any) {
      toastError(err.response?.data?.error || '修改失败');
    } finally {
      setUsernameLoading(false);
    }
  };

  const handleSync = async () => {
    try {
      await getSyncStatus();
      toastSuccess('同步状态已更新');
    } catch {
      toastError('同步失败');
    }
  };

  const handleBackup = async () => {
    try {
      toastSuccess('备份功能准备中...');
    } catch {
      toastError('备份失败');
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <SettingsIcon size={28} />
        设置
      </h1>

      <Card className="mb-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-800">
          <User size={20} />
          账户信息
        </h2>
        
        <form onSubmit={handleUpdateUsername} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">用户名</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="输入用户名"
            />
          </div>
          <Button type="submit" loading={usernameLoading}>保存用户名</Button>
        </form>
      </Card>

      <Card className="mb-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-800">
          <Lock size={20} />
          修改密码
        </h2>
        
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">当前密码</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="输入当前密码"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">新密码</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="输入新密码"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">确认新密码</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="再次输入新密码"
            />
          </div>
          <Button type="submit" loading={passwordLoading}>修改密码</Button>
        </form>
      </Card>

      <Card className="mb-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-800">
          <Bell size={20} />
          通知设置
        </h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-gray-700">课程提醒</span>
            <span className="text-sm text-gray-500">上课前15分钟提醒</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-700">作业提醒</span>
            <span className="text-sm text-gray-500">截止日期前1天提醒</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-700">考试提醒</span>
            <span className="text-sm text-gray-500">考试前3天提醒</span>
          </div>
        </div>
      </Card>

      <Card className="mb-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-800">
          <Calendar size={20} />
          学期设置
        </h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">当前周数</label>
            <input
              type="number"
              value={settings.currentWeek}
              onChange={(e) => setCurrentWeek(parseInt(e.target.value) || 1)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              min="1"
              max="20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">学期开始日期</label>
            <input
              type="date"
              value={settings.semesterStartDate}
              onChange={(e) => setSemesterStartDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">总周数</label>
            <input
              type="number"
              value={settings.totalWeeks}
              onChange={(e) => setTotalWeeks(parseInt(e.target.value) || 16)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              min="1"
              max="30"
            />
          </div>
        </div>
      </Card>

      <Card className="mb-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-800">
          <RefreshCw size={20} />
          数据同步
        </h2>
        
        <div className="space-y-3">
          <Button onClick={handleSync} variant="secondary">检查同步状态</Button>
          <Button onClick={handleBackup} variant="secondary">备份数据</Button>
        </div>
      </Card>

      <Card>
        <Button onClick={handleLogout} variant="danger" className="w-full">
          <LogOut size={18} className="mr-2" />
          退出登录
        </Button>
      </Card>
    </div>
  );
};
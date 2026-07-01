import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { post } from '@/utils/request';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { useToastStore } from '@/store/toastStore';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const toast = useToastStore((state) => state.success);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('请输入用户名');
      return;
    }
    if (!password) {
      setError('请输入密码');
      return;
    }

    setLoading(true);
    try {
      const response = await post('/api/auth/login', {
        username: username.trim(),
        password
      });

      if (response.data && response.data.token) {
        login(response.data.token, response.data.user, response.data.csrfToken);
        toast('登录成功');
        navigate('/');
      } else {
        setError('登录失败，请重试');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || '登录失败，请检查用户名和密码');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4 safe-area-top safe-area-bottom">
      <Card className="w-full max-w-md mobile:rounded-xl mobile:shadow-xl">
        <div className="text-center mb-6 mobile:mb-4">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 mobile:w-12 mobile:h-12 mobile:mb-3">
            <span className="text-white text-2xl font-bold mobile:text-xl">课</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mobile:text-xl">班级课表助手</h1>
          <p className="text-gray-500 mt-2 text-sm">登录您的账户</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">用户名</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors mobile:text-base"
              placeholder="请输入用户名"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors mobile:text-base"
              placeholder="请输入密码"
              disabled={loading}
            />
          </div>

          {error && (
            <div className="text-red-500 text-sm text-center">{error}</div>
          )}

          <Button type="submit" className="w-full touch-active" loading={loading}>
            {loading ? '登录中...' : '登录'}
          </Button>
        </form>

        <p className="text-center text-gray-500 mt-4 mobile:mt-3 text-sm">
          还没有账户？{' '}
          <Link to="/register" className="text-blue-600 hover:text-blue-700 font-medium">
            立即注册
          </Link>
        </p>
      </Card>
    </div>
  );
};
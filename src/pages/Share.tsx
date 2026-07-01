import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCourseStore } from '@/store/courseStore';
import { useSettingsStore } from '@/store/settingsStore';
import { WeekGrid } from '@/components/WeekGrid';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';

import { ArrowLeft, Download, Link, Image } from 'lucide-react';

export const Share: React.FC = () => {
  const navigate = useNavigate();
  const { courses } = useCourseStore();
  const { settings } = useSettingsStore();
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [shareLink, setShareLink] = useState<string | null>(null);

  const handleGenerateImage = async () => {
    const { generateScheduleImage } = await import('@/utils/shareUtils');
    const url = await generateScheduleImage('schedule-grid');
    if (url) {
      setImageUrl(url);
    }
  };

  const handleDownload = async () => {
    if (imageUrl) {
      const { downloadImage } = await import('@/utils/shareUtils');
      downloadImage(imageUrl, `schedule-week-${settings.currentWeek}.png`);
    }
  };

  const handleCopyImage = async () => {
    if (imageUrl) {
      const { copyImageToClipboard } = await import('@/utils/shareUtils');
      const success = await copyImageToClipboard(imageUrl);
      if (success) {
        alert('图片已复制到剪贴板');
      } else {
        alert('复制失败,请手动下载图片');
      }
    }
  };

  const handleGenerateLink = async () => {
    const { generateShareLink } = await import('@/utils/shareUtils');
    const link = generateShareLink(courses);
    setShareLink(link);
  };

  const handleCopyLink = () => {
    if (shareLink) {
      navigator.clipboard.writeText(shareLink);
      alert('链接已复制到剪贴板');
    }
  };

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
          <h1 className="text-xl font-bold text-gray-800">分享课表</h1>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
        {/* 课表预览 */}
        <Card>
          <h3 className="font-semibold text-gray-800 mb-4">第 {settings.currentWeek} 周课表预览</h3>
          <div id="schedule-grid">
            <WeekGrid courses={courses} currentWeek={settings.currentWeek} />
          </div>
        </Card>

        {/* 生成图片 */}
        <Card>
          <h3 className="font-semibold text-gray-800 mb-3">生成课表图片</h3>
          <div className="flex gap-2 mb-4">
            <Button onClick={handleGenerateImage}>
              <Image size={16} className="mr-2" />
              生成图片
            </Button>
          </div>

          {imageUrl && (
            <div className="space-y-3">
              <img src={imageUrl} alt="Schedule" className="w-full rounded-lg shadow-md" />
              <div className="flex gap-2">
                <Button variant="secondary" onClick={handleDownload}>
                  <Download size={16} className="mr-2" />
                  下载图片
                </Button>
                <Button variant="secondary" onClick={handleCopyImage}>
                  复制图片
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* 生成分享链接 */}
        <Card>
          <h3 className="font-semibold text-gray-800 mb-3">生成分享链接</h3>
          <Button onClick={handleGenerateLink}>
            <Link size={16} className="mr-2" />
            生成链接
          </Button>

          {shareLink && (
            <div className="mt-4 space-y-2">
              <div className="p-3 bg-gray-50 rounded-lg text-xs break-all">
                {shareLink}
              </div>
              <Button variant="secondary" onClick={handleCopyLink}>
                复制链接
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
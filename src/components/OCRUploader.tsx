import { useState, useRef } from 'react';
import { Camera, Image, X, Loader2, CheckCircle, Monitor } from 'lucide-react';
import { ocrService, type RecognizedData } from '@/services/ocrService';

interface OCRUploaderProps {
  onResults: (data: RecognizedData) => void;
}

export const OCRUploader = ({ onResults }: OCRUploaderProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadMode, setUploadMode] = useState<'camera' | 'gallery'>('gallery');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const preview = await ocrService.getImagePreview(file);
      setImagePreview(preview);

      const results = await ocrService.uploadAndAnalyze(file);
      onResults(results);
    } catch (error) {
      console.error('OCR analysis failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCameraClick = () => {
    setUploadMode('camera');
    fileInputRef.current?.click();
  };

  const handleGalleryClick = () => {
    setUploadMode('gallery');
    fileInputRef.current?.click();
  };

  const handleScreenshot = async () => {
    if (!('getDisplayMedia' in navigator)) {
      alert('您的浏览器不支持截图功能，请使用其他方式上传图片');
      return;
    }

    setIsLoading(true);
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true
      });

      const video = document.createElement('video');
      video.srcObject = stream;
      await new Promise((resolve) => video.onloadedmetadata = resolve);

      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0);

      stream.getTracks().forEach(track => track.stop());

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((b) => resolve(b), 'image/png');
      });

      if (!blob) throw new Error('截图失败');

      const file = new File([blob], 'screenshot.png', { type: 'image/png' });
      const preview = await ocrService.getImagePreview(file);
      setImagePreview(preview);

      const results = await ocrService.uploadAndAnalyze(file);
      onResults(results);
    } catch (error) {
      console.error('Screenshot failed:', error);
      alert('截图失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture={uploadMode === 'camera' ? 'environment' : undefined}
        onChange={handleFileChange}
        className="hidden"
      />

      {isLoading && (
        <div className="flex flex-col items-center gap-4 py-8">
          <Loader2 size={40} className="text-blue-500 animate-spin" />
          <p className="text-gray-600">正在识别图片...</p>
        </div>
      )}

      {!isLoading && !imagePreview && (
        <div>
          <div className="flex justify-center gap-3 mb-4 flex-wrap">
            <button
              onClick={handleCameraClick}
              className="flex flex-col items-center gap-2 p-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors touch-active min-w-[80px]"
            >
              <Camera size={28} />
              <span className="text-xs">拍照识别</span>
            </button>
            <button
              onClick={handleGalleryClick}
              className="flex flex-col items-center gap-2 p-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors touch-active min-w-[80px]"
            >
              <Image size={28} />
              <span className="text-xs">相册选择</span>
            </button>
            <button
              onClick={handleScreenshot}
              className="flex flex-col items-center gap-2 p-3 bg-purple-500 text-white rounded-xl hover:bg-purple-600 transition-colors touch-active min-w-[80px]"
            >
              <Monitor size={28} />
              <span className="text-xs">截图导入</span>
            </button>
          </div>
          <p className="text-gray-500 text-sm">支持课程表、成绩单、学生信息表等识别</p>
          <p className="text-gray-400 text-xs mt-2">支持 JPG、PNG、BMP 格式</p>
        </div>
      )}

      {imagePreview && !isLoading && (
        <div className="relative">
          <img
            src={imagePreview}
            alt="Preview"
            className="max-w-full max-h-64 object-contain rounded-lg mx-auto"
          />
          <button
            onClick={handleClear}
            className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
          >
            <X size={16} />
          </button>
          <div className="mt-4 flex items-center justify-center gap-2 text-green-600">
            <CheckCircle size={20} />
            <span className="text-sm font-medium">图片已上传，正在分析...</span>
          </div>
        </div>
      )}
    </div>
  );
};
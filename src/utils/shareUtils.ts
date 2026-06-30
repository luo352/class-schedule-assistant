import html2canvas from 'html2canvas';

// 生成课表图片
export async function generateScheduleImage(elementId: string): Promise<string | null> {
  try {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error('Element not found');
    }

    const canvas = await html2canvas(element, {
      backgroundColor: '#ffffff',
      scale: 2, // 提高图片质量
      logging: false,
      useCORS: true
    });

    return canvas.toDataURL('image/png');
  } catch (error) {
    console.error('Error generating schedule image:', error);
    return null;
  }
}

// 下载图片
export function downloadImage(imageDataUrl: string, filename: string = 'schedule.png'): void {
  const link = document.createElement('a');
  link.href = imageDataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// 复制图片到剪贴板
export async function copyImageToClipboard(imageDataUrl: string): Promise<boolean> {
  try {
    const response = await fetch(imageDataUrl);
    const blob = await response.blob();
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': blob })
    ]);
    return true;
  } catch (error) {
    console.error('Error copying image to clipboard:', error);
    return false;
  }
}

// 生成分享链接（简化版本，仅包含基础数据）
export function generateShareLink(courses: any[]): string {
  const baseUrl = window.location.origin;
  const encodedData = encodeURIComponent(JSON.stringify(courses));
  return `${baseUrl}/#/share?data=${encodedData}`;
}

// 从分享链接解析数据（支持 HashRouter 格式）
export function parseShareLink(url: string): any[] | null {
  try {
    const urlObj = new URL(url);
    
    const searchData = urlObj.searchParams.get('data');
    if (searchData) {
      return JSON.parse(decodeURIComponent(searchData));
    }

    const hashIndex = urlObj.hash.indexOf('?');
    if (hashIndex !== -1) {
      const hashQueryString = urlObj.hash.substring(hashIndex);
      const hashParams = new URLSearchParams(hashQueryString);
      const hashData = hashParams.get('data');
      if (hashData) {
        return JSON.parse(decodeURIComponent(hashData));
      }
    }

    return null;
  } catch (error) {
    console.error('Error parsing share link:', error);
    return null;
  }
}
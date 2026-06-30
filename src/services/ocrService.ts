export interface OCRResult {
  text: string;
  lines: string[];
  confidence: number;
}

export interface CourseTableResult {
  name: string;
  teacher: string;
  classroom: string;
  day: number;
  startPeriod: number;
  endPeriod: number;
  color: string;
}

export interface RecognizedData {
  type: 'course_table' | 'score' | 'student_info' | 'unknown';
  courses?: CourseTableResult[];
  text?: string;
  lines?: string[];
}

export const ocrService = {
  async recognizeImage(_file: File): Promise<OCRResult> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockText = `高等数学 张老师 A101 周一 1-2节
大学英语 李老师 B202 周二 3-4节
计算机基础 王老师 C301 周三 1-2节
物理实验 赵老师 D401 周四 5-6节
线性代数 孙老师 A102 周五 1-2节`;
        
        const lines = mockText.split('\n').filter(line => line.trim());
        
        resolve({
          text: mockText,
          lines,
          confidence: 0.92
        });
      }, 1500);
    });
  },

  async extractCourseTable(text: string): Promise<CourseTableResult[]> {
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
    const results: CourseTableResult[] = [];
    const lines = text.split('\n').filter(line => line.trim());
    
    const dayMap: Record<string, number> = {
      '周一': 1, '周二': 2, '周三': 3, '周四': 4, '周五': 5, '周六': 6, '周日': 0
    };

    lines.forEach((line, index) => {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 5) {
        const dayMatch = line.match(/周一|周二|周三|周四|周五|周六|周日/);
        const periodMatch = line.match(/(\d+)-(\d+)节/);
        
        if (dayMatch && periodMatch) {
          results.push({
            name: parts[0],
            teacher: parts[1],
            classroom: parts[2],
            day: dayMap[dayMatch[0]] || 1,
            startPeriod: parseInt(periodMatch[1], 10),
            endPeriod: parseInt(periodMatch[2], 10),
            color: colors[index % colors.length]
          });
        }
      }
    });

    return results;
  },

  async analyzeImage(file: File): Promise<RecognizedData> {
    const ocrResult = await this.recognizeImage(file);
    const courses = await this.extractCourseTable(ocrResult.text);

    if (courses.length > 0) {
      return {
        type: 'course_table',
        courses,
        text: ocrResult.text,
        lines: ocrResult.lines
      };
    }

    return {
      type: 'unknown',
      text: ocrResult.text,
      lines: ocrResult.lines
    };
  },

  async uploadAndAnalyze(file: File): Promise<RecognizedData> {
    return this.analyzeImage(file);
  },

  async getImagePreview(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
};
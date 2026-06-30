import { describe, it, expect } from 'vitest';
import { ocrService } from '../services/ocrService';

describe('OCR Service', () => {
  it('should recognize text from image', async () => {
    const file = new File(['dummy'], 'test.jpg', { type: 'image/jpeg' });
    const result = await ocrService.recognizeImage(file);

    expect(result.text).toBeDefined();
    expect(result.lines?.length).toBeGreaterThan(0);
    expect(result.confidence).toBeGreaterThan(0);
  });

  it('should extract course table from text', async () => {
    const mockText = `高等数学 张老师 A101 周一 1-2节
大学英语 李老师 B202 周二 3-4节
计算机基础 王老师 C301 周三 1-2节
物理实验 赵老师 D401 周四 5-6节
线性代数 孙老师 A102 周五 1-2节`;

    const courses = await ocrService.extractCourseTable(mockText);

    expect(courses.length).toBeGreaterThan(0);
    expect(courses[0].name).toBe('高等数学');
    expect(courses[0].teacher).toBe('张老师');
    expect(courses[0].classroom).toBe('A101');
  });

  it('should parse multiple courses', async () => {
    const mockText = `高等数学 张老师 A101 周一 1-2节
大学英语 李老师 B202 周二 3-4节
计算机基础 王老师 C301 周三 1-2节
物理实验 赵老师 D401 周四 5-6节
线性代数 孙老师 A102 周五 1-2节`;

    const courses = await ocrService.extractCourseTable(mockText);

    expect(courses.length).toBeGreaterThanOrEqual(5);
  });

  it('should return proper day and period for courses', async () => {
    const mockText = `高等数学 张老师 A101 周一 1-2节`;

    const courses = await ocrService.extractCourseTable(mockText);
    const firstCourse = courses[0];

    expect(firstCourse.day).toBeDefined();
    expect(firstCourse.startPeriod).toBeDefined();
    expect(firstCourse.endPeriod).toBeDefined();
    expect(firstCourse.day).toBe(1);
    expect(firstCourse.startPeriod).toBe(1);
    expect(firstCourse.endPeriod).toBe(2);
  });

  it('should analyze image and return course table type', async () => {
    const file = new File(['dummy'], 'test.jpg', { type: 'image/jpeg' });
    const result = await ocrService.analyzeImage(file);

    expect(result.type).toBe('course_table');
    expect(result.courses?.length).toBeGreaterThan(0);
    expect(result.text).toBeDefined();
  });

  it('should upload and analyze image', async () => {
    const file = new File(['dummy'], 'test.jpg', { type: 'image/jpeg' });
    const result = await ocrService.uploadAndAnalyze(file);

    expect(result.type).toBeDefined();
    expect(result.text).toBeDefined();
  });
});
import { useEffect, useState, useCallback, useRef } from 'react';
import { useCourseStore } from '@/store/courseStore';
import { Course } from '@/types';

interface ImportResult {
  status: 'idle' | 'loading' | 'success' | 'error' | 'info';
  message: string;
  importedCount: number;
}

function extractDataParam(): string | null {
  const searchParams = new URLSearchParams(window.location.search);
  const searchData = searchParams.get('data');
  
  if (searchData) {
    return searchData;
  }

  const hashIndex = window.location.hash.indexOf('?');
  if (hashIndex !== -1) {
    const hashQueryString = window.location.hash.substring(hashIndex);
    const hashParams = new URLSearchParams(hashQueryString);
    return hashParams.get('data');
  }

  return null;
}

function removeDataParam(): void {
  let newUrl = window.location.pathname;
  const newSearchParams = new URLSearchParams(window.location.search);
  newSearchParams.delete('data');
  
  if (newSearchParams.toString()) {
    newUrl += `?${newSearchParams.toString()}`;
  }

  const hashIndex = window.location.hash.indexOf('?');
  if (hashIndex !== -1) {
    const hashPath = window.location.hash.substring(0, hashIndex);
    const hashQueryString = window.location.hash.substring(hashIndex);
    const newHashParams = new URLSearchParams(hashQueryString);
    newHashParams.delete('data');
    
    if (newHashParams.toString()) {
      newUrl += `${hashPath}?${newHashParams.toString()}`;
    } else {
      newUrl += hashPath;
    }
  } else if (window.location.hash) {
    newUrl += window.location.hash;
  }

  window.history.replaceState({}, document.title, newUrl);
}

export function useShareData(): ImportResult {
  const [result, setResult] = useState<ImportResult>({
    status: 'idle',
    message: '',
    importedCount: 0,
  });

  const hasImported = useRef(false);
  const { addCourse } = useCourseStore();

  const importData = useCallback(async () => {
    if (hasImported.current) return;

    try {
      const dataParam = extractDataParam();

      if (!dataParam) {
        return;
      }

      setResult({ status: 'loading', message: '正在导入课程数据...', importedCount: 0 });

      let importedCourses: Course[];
      try {
        importedCourses = JSON.parse(decodeURIComponent(dataParam));
      } catch {
        throw new Error('数据格式错误');
      }

      if (!Array.isArray(importedCourses)) {
        throw new Error('数据格式错误');
      }

      const validCourses = importedCourses.filter(
        (item): item is Course =>
          typeof item === 'object' &&
          item !== null &&
          typeof item.name === 'string' &&
          typeof item.teacher === 'string' &&
          typeof item.classroom === 'string'
      );

      if (validCourses.length === 0) {
        throw new Error('没有有效的课程数据');
      }

      const currentCourses = useCourseStore.getState().courses;
      let importedCount = 0;

      validCourses.forEach(course => {
        const exists = currentCourses.some(c => c.name === course.name && c.teacher === course.teacher);
        if (!exists) {
          addCourse({
            name: course.name,
            teacher: course.teacher,
            classroom: course.classroom,
            timeSlots: course.timeSlots || [],
            weeks: course.weeks || [],
            notes: course.notes || '',
          });
          importedCount++;
        }
      });

      hasImported.current = true;

      if (importedCount > 0) {
        setResult({
          status: 'success',
          message: `成功导入 ${importedCount} 门课程`,
          importedCount,
        });
      } else {
        setResult({
          status: 'info',
          message: '课程数据已存在，无需重复导入',
          importedCount: 0,
        });
      }

      removeDataParam();
    } catch (error) {
      hasImported.current = true;
      const message = error instanceof Error ? error.message : '导入失败';
      setResult({
        status: 'error',
        message: `导入失败：${message}`,
        importedCount: 0,
      });
    }
  }, [addCourse]);

  useEffect(() => {
    importData();
  }, [importData]);

  return result;
}
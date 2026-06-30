import { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from './common/Button';
import { RefreshCw, Home } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error, errorInfo: null };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({ error, errorInfo });
    console.error('Error Boundary caught an error:', error, errorInfo);
  }

  handleRetry = (): void => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  handleGoHome = (): void => {
    window.location.href = '/#/';
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
          <div className="text-center max-w-md">
            <div className="w-24 h-24 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
              <span className="text-4xl">⚠️</span>
            </div>
            
            <h1 className="text-2xl font-bold text-gray-800 mb-2">页面出错了</h1>
            <p className="text-gray-500 mb-6">
              抱歉，页面加载时出现了错误。
              <br />
              {this.state.error && (
                <span className="text-sm text-red-500">
                  {this.state.error.message}
                </span>
              )}
            </p>

            <div className="flex gap-3 justify-center">
              <Button onClick={this.handleRetry}>
                <RefreshCw size={18} className="mr-2" />
                重新加载
              </Button>
              <Button variant="secondary" onClick={this.handleGoHome}>
                <Home size={18} className="mr-2" />
                返回首页
              </Button>
            </div>

            <div className="mt-8 p-4 bg-gray-100 rounded-lg">
              <h3 className="text-sm font-medium text-gray-700 mb-2">技术信息</h3>
              <pre className="text-xs text-gray-500 text-left max-h-32 overflow-auto bg-gray-50 p-2 rounded">
                {this.state.error?.stack || '暂无详细信息'}
              </pre>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
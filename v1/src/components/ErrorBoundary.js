import React from 'react';
import * as UI from 'antd';
import { FontAwesomeIcon, faExclamationTriangle } from "../utils/icons";

/**
 * 错误边界组件
 * 捕获渲染期间的 JavaScript 错误，防止整个应用白屏
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
    
    const msg = error && error.message ? error.message : String(error);
    console.error('%c[ErrorBoundary] ' + msg, 'color:red;font-size:14px;font-weight:bold', errorInfo);
    
    if (typeof window !== 'undefined' && window.__ERROR_BOUNDARY_LOG__) {
      window.__ERROR_BOUNDARY_LOG__.push({ error, errorInfo, time: Date.now() });
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f5f5f5'
        }}>
          <div style={{
            textAlign: 'center',
            padding: '48px',
            background: '#fff',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            maxWidth: '480px'
          }}>
            <FontAwesomeIcon 
              icon={faExclamationTriangle} 
              style={{ fontSize: '64px', color: '#faad14', marginBottom: '24px' }}
            />
            <h2 style={{ margin: '0 0 16px', color: '#333' }}>
              页面出现异常
            </h2>
            <p style={{ color: '#666', margin: '0 0 32px', lineHeight: 1.6 }}>
              抱歉，页面加载过程中发生了错误。请尝试刷新或返回首页。
            </p>
            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
              <UI.Button 
                type="primary" 
                size="large"
                onClick={this.handleReload}
              >
                刷新页面
              </UI.Button>
              <UI.Button 
                size="large"
                onClick={this.handleGoHome}
              >
                返回首页
              </UI.Button>
            </div>
            {this.state.error && (
              <details style={{ marginTop: '32px', textAlign: 'left' }}>
                <summary style={{ cursor: 'pointer', color: '#999' }}>
                  错误详情
                </summary>
                <pre style={{ 
                  background: '#f6f8fa', 
                  padding: '16px', 
                  borderRadius: '4px',
                  fontSize: '12px',
                  overflow: 'auto',
                  maxHeight: '300px'
                }}>
                  {this.state.error.toString()}
                  {'\n\n'}
                  {this.state.errorInfo && this.state.errorInfo.componentStack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

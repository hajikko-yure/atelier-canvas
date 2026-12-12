import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || '予期しない表示エラーが発生しました。',
    };
  }

  handleResetAndReload = () => {
    try {
      localStorage.removeItem('atelier_canvas_current_project_v1');
    } catch {
      // ignore
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#F3F3F1] text-zinc-900 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E5E5E2] rounded-2xl p-6 shadow-xl space-y-4">
            <h1 className="text-base font-bold text-zinc-900">
              画面の読み込み中に問題が発生しました
            </h1>
            <p className="text-xs text-zinc-600 leading-relaxed">
              保存データの形式が合わず表示できなくなった可能性があります。下のボタンから初期状態にリセットして復帰できます。
            </p>
            {this.state.message && (
              <div className="p-2.5 rounded-lg bg-[#F8F8F7] border border-[#E5E5E2] text-[11px] font-mono text-zinc-600 break-all">
                {this.state.message}
              </div>
            )}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="flex-1 py-2 px-3 rounded-xl border border-[#E5E5E2] text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                再読み込み
              </button>
              <button
                type="button"
                onClick={this.handleResetAndReload}
                className="flex-1 py-2 px-3 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800"
              >
                初期状態にリセット
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

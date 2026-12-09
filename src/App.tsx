import { BookOpen } from 'lucide-react';
import type { TabId } from './types/learning';

const DEFAULT_TAB: TabId = 'alphabet';

export default function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-brand">
          <BookOpen size={22} color="#4F46E5" aria-hidden="true" />
          <span>Hangul Studio</span>
        </div>
        <span className="badge badge-primary">Tab: {DEFAULT_TAB}</span>
      </header>
      <main className="card">
        <h1 style={{ margin: '0 0 8px' }}>Chào mừng đến với Hangul Studio</h1>
        <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>
          Ứng dụng học bảng chữ cái <span className="kr-text">한글</span>, luyện viết và ôn tập từ vựng.
        </p>
      </main>
    </div>
  );
}

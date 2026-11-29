import { useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AppRouter } from './routes/AppRouter';
import { ToastContainer, type ToastItemData } from './components/ToastContainer';

export function App() {
  const [toasts, setToasts] = useState<ToastItemData[]>([]);

  const pushToast = (text: string, type: ToastItemData['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, type }]);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <BrowserRouter>
      <Layout>
        <AppRouter onNotify={pushToast} />
      </Layout>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </BrowserRouter>
  );
}

export default App;
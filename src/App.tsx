import { BrowserRouter, Route, Routes } from 'react-router';
import './App.css';
import { HEADER_NAV_ITEMS } from './data/navigation';
import { SUBBAR_DATA } from './data/subbar';
import { MainLayout } from './layouts';
import { HomePage, LoginPage, NotFoundPage } from './pages';
import { TasksProvider } from './context';
import { useEffect } from 'react';
import { instance } from './api/instance';

function App() {
  useEffect(() => {
    const testConnection = async () => {
      try {
        const response = await instance.get('/tasks');
        console.log('Успех! Ответ сервера:', response.data);
      } catch (error) {
        console.error('Запрос ушел, но вернулась ошибка:', error);
      }
    };

    testConnection();
  }, []);

  return (
    <TasksProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout navItems={HEADER_NAV_ITEMS} subbar={SUBBAR_DATA} />}>
            <Route path="/" element={<HomePage />} />
          </Route>
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </TasksProvider>
  );
}

export default App;

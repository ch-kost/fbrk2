import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { demoApi } from '../api/demo';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user, refreshMe } = useAuth();
  const [profileMessage, setProfileMessage] = useState('');
  const [demoMessage, setDemoMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setProfileMessage(`Вы вошли как ${user.first_name} ${user.last_name} (${user.role})`);
  }, [user]);

  const handleMe = async () => {
    setError('');
    try {
      await refreshMe();
      setProfileMessage('Профиль обновлен через /api/auth/me');
    } catch (err) {
      setError(err.response?.data?.error || 'Не удалось обновить профиль');
    }
  };

  const handleSellerRoute = async () => {
    setError('');
    try {
      const response = await demoApi.sellerOrAdmin();
      setDemoMessage(response.data.message);
    } catch (err) {
      setError(err.response?.data?.error || 'Нет доступа к маршруту seller/admin');
    }
  };

  const handleAdminRoute = async () => {
    setError('');
    try {
      const response = await demoApi.adminOnly();
      setDemoMessage(response.data.message);
    } catch (err) {
      setError(err.response?.data?.error || 'Нет доступа к admin route');
    }
  };

  return (
    <div className="grid two-columns">
      <section className="card">
        <h1>Личный кабинет</h1>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Имя:</strong> {user.first_name} {user.last_name}</p>
        <p><strong>Роль:</strong> {user.role}</p>
        <div className="inline-controls wrap">
          <button onClick={handleMe}>Проверить /me</button>
          <Link to="/products" className="button-link">Товары</Link>
          {user.role === 'admin' && <Link to="/users" className="button-link secondary">Пользователи</Link>}
        </div>
        {profileMessage && <div className="success">{profileMessage}</div>}
      </section>

      <section className="card">
        <h2>Проверка ролей</h2>
        <p>Эти кнопки проверяют защищенные маршруты из практики 11.</p>
        <div className="inline-controls wrap">
          <button onClick={handleSellerRoute}>seller/admin route</button>
          <button onClick={handleAdminRoute}>admin only route</button>
        </div>
        {demoMessage && <div className="success">{demoMessage}</div>}
        {error && <div className="error">{error}</div>}
      </section>
    </div>
  );
}

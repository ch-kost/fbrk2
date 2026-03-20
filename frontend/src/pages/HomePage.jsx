import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <section className="card auth-card">
      <h1>Shop App</h1>
      <p>Войди или зарегистрируйся, чтобы работать с товарами и ролями.</p>
      <div className="inline-controls">
        <Link to="/login" className="button-link">Войти</Link>
        <Link to="/register" className="button-link secondary">Регистрация</Link>
      </div>
    </section>
  );
}

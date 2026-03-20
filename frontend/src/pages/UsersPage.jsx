import { useEffect, useMemo, useState } from 'react';
import { usersApi } from '../api/users';

const initialForm = { email: '', first_name: '', last_name: '', role: 'user', isBlocked: false };

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const sortedUsers = useMemo(
    () => [...users].sort((a, b) => Number(a.id) - Number(b.id)),
    [users]
  );

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await usersApi.list();
      setUsers(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Не удалось загрузить пользователей');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const clearState = ({ keepFeedback = false } = {}) => {
    setSelectedId('');
    setForm(initialForm);
    if (!keepFeedback) {
      setError('');
      setMessage('');
    }
  };

  const selectUser = (user, { keepFeedback = false } = {}) => {
    setSelectedId(user.id);
    setForm({
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      role: user.role,
      isBlocked: Boolean(user.isBlocked),
    });
    if (!keepFeedback) {
      setError('');
      setMessage('');
    }
  };

  const handleFind = async () => {
    if (!selectedId) {
      setError('Укажи ID пользователя');
      return;
    }

    setError('');
    setMessage('');
    try {
      const response = await usersApi.getById(selectedId);
      selectUser(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Пользователь не найден');
    }
  };

  const handleUpdate = async () => {
    if (!selectedId) {
      setError('Сначала выбери пользователя');
      return;
    }

    setError('');
    setMessage('');
    try {
      const response = await usersApi.update(selectedId, form);
      await loadUsers();
      selectUser(response.data, { keepFeedback: true });
      setMessage('Пользователь обновлен');
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка обновления');
    }
  };

  const handleBlock = async () => {
    if (!selectedId) {
      setError('Сначала выбери пользователя');
      return;
    }

    setError('');
    setMessage('');
    try {
      await usersApi.block(selectedId);
      await loadUsers();
      clearState({ keepFeedback: true });
      setMessage('Пользователь заблокирован');
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка блокировки');
    }
  };

  return (
    <div className="grid two-columns">
      <section className="card">
        <div className="section-head">
          <h1>Пользователи</h1>
          <button onClick={loadUsers}>{loading ? 'Загрузка...' : 'Обновить список'}</button>
        </div>
        {error && <div className="error">{error}</div>}
        {message && <div className="success">{message}</div>}
        <div className="list">
          {sortedUsers.map((user) => (
            <article
              key={user.id}
              className={`item-row clickable ${selectedId === user.id ? 'active-row' : ''}`}
              onClick={() => selectUser(user)}
            >
              <div>
                <strong>#{user.id} {user.first_name} {user.last_name}</strong>
                <div>{user.email}</div>
                <small>{user.role} · {user.isBlocked ? 'blocked' : 'active'}</small>
              </div>
            </article>
          ))}
          {!sortedUsers.length && <p>Пользователей пока нет.</p>}
        </div>
      </section>

      <section className="card">
        <h2>Управление пользователем</h2>
        <div className="inline-controls wrap">
          <input placeholder="ID пользователя" value={selectedId} onChange={(e) => setSelectedId(e.target.value)} />
          <button onClick={handleFind}>Найти по ID</button>
          <button onClick={() => clearState()}>Очистить</button>
        </div>

        <div className="form-grid">
          <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input placeholder="Имя" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
          <input placeholder="Фамилия" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="user">user</option>
            <option value="seller">seller</option>
            <option value="admin">admin</option>
          </select>
          <label className="checkbox-row">
            <input type="checkbox" checked={Boolean(form.isBlocked)} onChange={(e) => setForm({ ...form, isBlocked: e.target.checked })} />
            Заблокирован
          </label>
          <div className="inline-controls wrap">
            <button onClick={handleUpdate} disabled={!selectedId}>Сохранить</button>
            <button onClick={handleBlock} disabled={!selectedId}>Заблокировать</button>
          </div>
        </div>
      </section>
    </div>
  );
}

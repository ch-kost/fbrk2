import { useEffect, useMemo, useState } from 'react';
import { productsApi } from '../api/products';
import { useAuth } from '../context/AuthContext';

const initialForm = { title: '', category: '', description: '', price: '' };

export default function ProductsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const canCreateOrEdit = ['seller', 'admin'].includes(user.role);
  const canDelete = user.role === 'admin';

  const sortedProducts = useMemo(
    () => [...products].sort((a, b) => Number(a.id) - Number(b.id)),
    [products]
  );

  const loadProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await productsApi.list();
      setProducts(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Не удалось загрузить товары');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const clearState = ({ keepFeedback = false } = {}) => {
    setSelectedId('');
    setSelectedProduct(null);
    setForm(initialForm);
    if (!keepFeedback) {
      setError('');
      setMessage('');
    }
  };

  const selectProduct = (product, { keepFeedback = false } = {}) => {
    setSelectedId(product.id);
    setSelectedProduct(product);
    setForm({
      title: product.title,
      category: product.category,
      description: product.description,
      price: String(product.price),
    });
    if (!keepFeedback) {
      setError('');
      setMessage('');
    }
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      const response = await productsApi.create({ ...form, price: Number(form.price) });
      await loadProducts();
      selectProduct(response.data, { keepFeedback: true });
      setMessage('Товар создан');
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка создания');
    }
  };

  const handleFind = async () => {
    if (!selectedId) {
      setError('Укажи ID товара');
      return;
    }

    setError('');
    setMessage('');
    try {
      const response = await productsApi.getById(selectedId);
      selectProduct(response.data);
    } catch (err) {
      setSelectedProduct(null);
      setError(err.response?.data?.error || 'Товар не найден');
    }
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    if (!selectedId) {
      setError('Сначала выбери товар');
      return;
    }

    setError('');
    setMessage('');
    try {
      const response = await productsApi.update(selectedId, { ...form, price: Number(form.price) });
      await loadProducts();
      selectProduct(response.data, { keepFeedback: true });
      setMessage('Товар обновлен');
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка обновления');
    }
  };

  const handleDelete = async () => {
    if (!selectedId) {
      setError('Сначала выбери товар');
      return;
    }

    setError('');
    setMessage('');
    try {
      await productsApi.remove(selectedId);
      await loadProducts();
      clearState({ keepFeedback: true });
      setMessage('Товар удален');
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка удаления');
    }
  };

  return (
    <div className="grid two-columns">
      <section className="card">
        <div className="section-head">
          <div>
            <h1>Товары</h1>
            <p>Роль: <strong>{user.role}</strong></p>
          </div>
          <button onClick={loadProducts}>{loading ? 'Загрузка...' : 'Обновить список'}</button>
        </div>

        {error && <div className="error">{error}</div>}
        {message && <div className="success">{message}</div>}

        <div className="list">
          {sortedProducts.map((product) => (
            <article
              key={product.id}
              className={`item-row clickable ${selectedId === product.id ? 'active-row' : ''}`}
              onClick={() => selectProduct(product)}
            >
              <div>
                <strong>#{product.id} {product.title}</strong>
                <div>{product.category} · {product.price} ₽</div>
                <small>{product.description}</small>
              </div>
            </article>
          ))}
          {!sortedProducts.length && <p>Товаров пока нет.</p>}
        </div>
      </section>

      <section className="card">
        <h2>Работа с товаром</h2>
        <div className="inline-controls wrap">
          <input placeholder="ID товара" value={selectedId} onChange={(e) => setSelectedId(e.target.value)} />
          <button onClick={handleFind}>Найти по ID</button>
          <button onClick={() => clearState()}>Очистить</button>
        </div>

        {selectedProduct && (
          <div className="details-box">
            <p><strong>{selectedProduct.title}</strong></p>
            <p>{selectedProduct.description}</p>
            <p>Категория: {selectedProduct.category}</p>
            <p>Цена: {selectedProduct.price} ₽</p>
          </div>
        )}

        {canCreateOrEdit ? (
          <>
            <h2>{selectedProduct ? 'Редактирование товара' : 'Создание товара'}</h2>
            <form className="form-grid" onSubmit={selectedProduct ? handleUpdate : handleCreate}>
              <input required placeholder="Название" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <input required placeholder="Категория" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              <textarea required placeholder="Описание" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <input required placeholder="Цена" type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              <button type="submit">{selectedProduct ? 'Сохранить изменения' : 'Создать'}</button>
            </form>

            {selectedProduct && canDelete && (
              <div className="inline-controls wrap">
                <button onClick={handleDelete}>Удалить</button>
              </div>
            )}
          </>
        ) : (
          <p>У тебя роль user, поэтому доступны только просмотр списка и поиск товара.</p>
        )}
      </section>
    </div>
  );
}

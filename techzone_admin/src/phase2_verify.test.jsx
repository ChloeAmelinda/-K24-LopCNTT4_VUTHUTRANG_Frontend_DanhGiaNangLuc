import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import ProductsPage from './pages/ProductsPage.jsx';
import api from './api/axiosClient.js';

const mockCategories = [
  { id: 'phone', name: 'Điện thoại' },
  { id: 'laptop', name: 'Laptop' },
];

const makeProducts = (count, prefix = 'Sản phẩm') =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `${prefix} ${i + 1}`,
    sku: `TEST-${String(i + 1).padStart(3, '0')}`,
    category: i % 2 === 0 ? 'phone' : 'laptop',
    price: 1000000,
    stock: 10,
    status: 'active',
  }));

function LocationDisplay() {
  const loc = useLocation();
  return <div data-testid="location">{loc.pathname + loc.search}</div>;
}

describe('Phase 2 verification', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('debounces search input by 300ms and resets page to 1', async () => {
    vi.useFakeTimers();
    const getSpy = vi.spyOn(api, 'get').mockImplementation((url) => {
      if (url === '/categories') return Promise.resolve({ data: mockCategories });
      return Promise.resolve({ data: { data: makeProducts(12), total: 120 } });
    });

    render(
      <MemoryRouter initialEntries={['/products?page=2']}>
        <Routes>
          <Route path="/products" element={<><ProductsPage /><LocationDisplay /></>} />
        </Routes>
      </MemoryRouter>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    const input = screen.getByTestId('search-input');
    fireEvent.change(input, { target: { value: 'd' } });
    fireEvent.change(input, { target: { value: 'di' } });
    fireEvent.change(input, { target: { value: 'die' } });
    fireEvent.change(input, { target: { value: 'dien' } });

    const callsBeforeDebounce = getSpy.mock.calls.filter(([u]) => u === '/products').length;
    expect(callsBeforeDebounce).toBe(1);

    await act(async () => {
      vi.advanceTimersByTime(300);
      await Promise.resolve();
    });

    const productCalls = getSpy.mock.calls.filter(([u]) => u === '/products');
    expect(productCalls.length).toBe(2);
    expect(productCalls[1][1].params).toMatchObject({ q: 'dien', page: 1, limit: 12 });
    expect(screen.getByTestId('location').textContent).toBe('/products?q=dien');
  });

  it('aborts previous request with AbortController when params change', async () => {
    const signals = [];
    vi.spyOn(api, 'get').mockImplementation((url, config) => {
      if (url === '/categories') return Promise.resolve({ data: mockCategories });
      signals.push(config.signal);
      return new Promise((resolve, reject) => {
        config.signal.addEventListener('abort', () => {
          const err = new Error('canceled');
          err.name = 'CanceledError';
          reject(err);
        });
        if (config.params.category === 'laptop') {
          setTimeout(() => resolve({ data: { data: makeProducts(2, 'Laptop'), total: 2 } }), 10);
        }
      });
    });

    render(
      <MemoryRouter initialEntries={['/products?q=dien']}>
        <Routes>
          <Route path="/products" element={<ProductsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => expect(signals.length).toBe(1));
    expect(signals[0].aborted).toBe(false);

    fireEvent.change(screen.getByTestId('category-filter'), { target: { value: 'laptop' } });

    await waitFor(() => expect(signals.length).toBe(2));
    expect(signals[0].aborted).toBe(true);
  });

  it('syncs from URL and handles pagination + edge cases (page=-3, page=999)', async () => {
    vi.spyOn(api, 'get').mockImplementation((url) => {
      if (url === '/categories') return Promise.resolve({ data: mockCategories });
      return Promise.resolve({ data: { data: makeProducts(12), total: 120 } });
    });

    render(
      <MemoryRouter initialEntries={['/products?q=laptop&category=laptop&status=active&page=2']}>
        <Routes>
          <Route path="/products" element={<ProductsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByTestId('page-current').textContent).toBe('2 / 10'));
    expect(screen.getByTestId('search-input').value).toBe('laptop');
    expect(screen.getByTestId('category-filter').value).toBe('laptop');
    expect(screen.getByTestId('status-filter').value).toBe('active');
    expect(screen.getByTestId('page-prev').disabled).toBe(false);
    expect(screen.getByTestId('page-next').disabled).toBe(false);
  });

  it('clamps page=999 to last page (10 / 10) and page=-3 to 1 / 10', async () => {
    vi.spyOn(api, 'get').mockImplementation((url) => {
      if (url === '/categories') return Promise.resolve({ data: mockCategories });
      return Promise.resolve({ data: { data: makeProducts(12), total: 120 } });
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={['/products?page=999']}>
        <Routes>
          <Route path="/products" element={<><ProductsPage /><LocationDisplay /></>} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByTestId('page-current').textContent).toBe('10 / 10'));
    expect(screen.getByTestId('page-next').disabled).toBe(true);
    unmount();

    render(
      <MemoryRouter initialEntries={['/products?page=-3']}>
        <Routes>
          <Route path="/products" element={<ProductsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByTestId('page-current').textContent).toBe('1 / 10'));
    expect(screen.getByTestId('page-prev').disabled).toBe(true);
  });
});


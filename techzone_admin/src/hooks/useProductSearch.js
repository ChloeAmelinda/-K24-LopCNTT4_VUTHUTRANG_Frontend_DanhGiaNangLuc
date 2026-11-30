import { useCallback, useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

/**
 * Custom hook tải danh sách sản phẩm theo từ khoá, danh mục, trạng thái và trang.
 * Tự động huỷ request cũ bằng AbortController khi tham số thay đổi.
 */
export default function useProductSearch(params = {}) {
  const { q = '', category = '', status = '', page = 1, limit = 12 } = params;

  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  const refetch = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setError('');

      const queryParams = { page, limit };
      const trimmedQ = typeof q === 'string' ? q.trim() : '';
      if (trimmedQ) queryParams.q = trimmedQ;
      if (category) queryParams.category = category;
      if (status) queryParams.status = status;

      try {
        const res = await api.get('/products', {
          params: queryParams,
          signal: controller.signal,
        });
        if (!active || controller.signal.aborted) return;
        setData(res.data?.data ?? []);
        setTotal(res.data?.total ?? 0);
      } catch (err) {
        if (
          err.name === 'CanceledError' ||
          err.code === 'ERR_CANCELED' ||
          controller.signal.aborted ||
          !active
        ) {
          return;
        }
        const msg =
          err.response?.data?.message ||
          err.message ||
          'Không thể tải danh sách sản phẩm';
        setError(msg);
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadTick]);

  return { data, total, loading, error, refetch };
}


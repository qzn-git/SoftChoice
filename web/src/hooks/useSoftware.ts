import { useState, useEffect } from 'react';
import { Software } from '@/types';
import { softwareAPI } from '@/api';

export function useSoftwareList(params: {
  search?: string;
  platform?: string;
  category?: string;
  price?: string;
  sort?: string;
  page?: number;
  limit?: number;
} = {}) {
  const [softwareList, setSoftwareList] = useState<Software[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchSoftware();
  }, [params]);

  const fetchSoftware = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await softwareAPI.getAll(params);
      if (result.success && result.data) {
        setSoftwareList(result.data.list || []);
        setTotal(result.data.total || 0);
      } else {
        setError(result.message || '获取软件列表失败');
      }
    } catch (err) {
      setError('网络请求失败');
    } finally {
      setLoading(false);
    }
  };

  return { softwareList, loading, error, total, refetch: fetchSoftware };
}

export function useSoftwareDetail(id: string) {
  const [software, setSoftware] = useState<Software | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetchSoftware();
  }, [id]);

  const fetchSoftware = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await softwareAPI.getById(id);
      if (result.success && result.data) {
        setSoftware(result.data);
      } else {
        setError(result.message || '获取软件详情失败');
      }
    } catch (err) {
      setError('网络请求失败');
    } finally {
      setLoading(false);
    }
  };

  return { software, loading, error, refetch: fetchSoftware };
}

export function useSoftwareStats() {
  const [stats, setStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const result = await softwareAPI.getStats();
      if (result.success && result.data) {
        setStats(result.data);
      }
    } catch (err) {
      console.error('获取统计数据失败:', err);
    } finally {
      setLoading(false);
    }
  };

  return { stats, loading };
}
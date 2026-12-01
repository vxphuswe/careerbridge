import { useCallback, useEffect, useState } from 'react';
import { api } from './lib/api';
import { useAuth } from './auth';

// The full student state (GET /api/plan) is cached per account so moving between pages is instant.
// Any mutation that returns a fresh state pushes it with setPlan; every mounted page receives it.
const planCache = new Map();
const listeners = new Set();
const publish = (userId, state) => { planCache.set(userId, state); listeners.forEach((fn) => fn(userId, state)); };

export function invalidatePlanCache(userId) {
  if (userId) planCache.delete(userId);
  else planCache.clear();
}

export function usePlan() {
  const { user } = useAuth();
  const userId = user?.id || null;
  const [plan, setLocal] = useState(() => (userId ? planCache.get(userId) || null : null));
  const [loading, setLoading] = useState(() => !userId || !planCache.has(userId));
  const [error, setError] = useState('');

  useEffect(() => {
    const onPublish = (id, state) => { if (id === userId) setLocal(state); };
    listeners.add(onPublish);
    return () => listeners.delete(onPublish);
  }, [userId]);

  useEffect(() => {
    let active = true;
    setError('');
    if (!userId) { setLocal(null); setLoading(false); return undefined; }
    const cached = planCache.get(userId);
    if (cached) { setLocal(cached); setLoading(false); return undefined; }
    setLoading(true);
    api('/plan').then((next) => { if (active) publish(userId, next); })
      .catch((err) => { if (active) setError(err.message || 'Could not load your roadmap.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [userId]);

  const refresh = useCallback(async () => {
    if (!userId) return null;
    setError('');
    if (!planCache.has(userId)) setLoading(true);
    try {
      const next = await api('/plan');
      publish(userId, next);
      return next;
    } catch (err) {
      if (!planCache.has(userId)) setError(err.message || 'Could not load your roadmap.');
      throw err;
    } finally { setLoading(false); }
  }, [userId]);

  const setPlan = useCallback((next) => { if (userId && next) publish(userId, next); }, [userId]);
  return { plan, setPlan, loading, error, refresh };
}

// Lesson library (static, cached once per session).
let lessonsCache = null;
export function useLessons() {
  const [topics, setTopics] = useState(lessonsCache);
  const [error, setError] = useState('');
  useEffect(() => {
    if (lessonsCache) return undefined;
    let active = true;
    api('/lessons').then((d) => { lessonsCache = d.topics; if (active) setTopics(d.topics); }).catch((e) => active && setError(e.message));
    return () => { active = false; };
  }, []);
  return { topics, error };
}

export function useScrolled(offset = 8) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > offset);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [offset]);
  return scrolled;
}

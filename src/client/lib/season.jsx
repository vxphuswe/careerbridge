import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { storage } from './api';

// Seasonal themes. The interface changes by itself on these dates; students can also pick a
// theme or turn it off in Profile › Account. To add an event (Trung thu, 20/11…), add an entry
// here, styles under [data-season="<id>"] in app.css and, if you like, a scene in AuthScene.jsx.
const TET_DATES = { 2025: '01-29', 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2031: '01-23', 2032: '02-11', 2033: '01-31', 2034: '02-19', 2035: '02-08' };
const DAY = 86400000;
const local = (y, md) => { const [m, d] = md.split('-').map(Number); return new Date(y, m - 1, d); };

export const SEASONS = [
  { id: 'christmas', name: ['Giáng sinh', 'Christmas'], emoji: '🎄',
    // 1–31 December
    active: (d) => d.getMonth() === 11,
    greeting: ['Giáng sinh an lành', 'Merry Christmas'] },
  { id: 'tet', name: ['Tết', 'Lunar New Year'], emoji: '🧧',
    // three weeks before Tết until a week after
    active: (d) => [d.getFullYear(), d.getFullYear() + 1].some((y) => {
      if (!TET_DATES[y]) return false;
      const tet = local(y, TET_DATES[y]);
      const diff = (new Date(d.getFullYear(), d.getMonth(), d.getDate()) - tet) / DAY;
      return diff >= -21 && diff <= 7;
    }),
    greeting: ['Chúc mừng năm mới', 'Happy Lunar New Year'] }
];

export const seasonFor = (date = new Date()) => SEASONS.find((s) => s.active(date)) || null;

const KEY = 'careerbridge_season';
const SeasonContext = createContext({ season: null, choice: 'auto', setChoice: () => {} });

export function SeasonProvider({ children }) {
  const [choice, setChoiceState] = useState(() => storage.get(KEY, 'auto'));
  const season = useMemo(() => {
    if (choice === 'off') return null;
    if (choice !== 'auto') return SEASONS.find((s) => s.id === choice) || null;
    return seasonFor(new Date());
  }, [choice]);
  useEffect(() => {
    if (season) document.documentElement.dataset.season = season.id;
    else delete document.documentElement.dataset.season;
  }, [season]);
  const setChoice = useCallback((value) => { storage.set(KEY, value); setChoiceState(value); }, []);
  const value = useMemo(() => ({ season, choice, setChoice }), [season, choice, setChoice]);
  return <SeasonContext.Provider value={value}>{children}</SeasonContext.Provider>;
}

export const useSeason = () => useContext(SeasonContext);

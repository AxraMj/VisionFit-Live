import type { Session, Settings } from '../types';
const KEY='visionfit.sessions.v1';
export const defaultSettings:Settings={target:12,audio:true,cloudConsent:false,mirror:true};
export function loadSettings():Settings{try{const value=JSON.parse(localStorage.getItem('visionfit.settings.v1')??'{}');return {target:[6,12,15,20].includes(value.target)?value.target:12,audio:typeof value.audio==='boolean'?value.audio:true,cloudConsent:value.cloudConsent===true,mirror:typeof value.mirror==='boolean'?value.mirror:true};}catch{return defaultSettings;}}
export function saveSettings(s:Settings){try{localStorage.setItem('visionfit.settings.v1',JSON.stringify(s));}catch{/* Session remains usable if storage is full. */}}
export function loadSessions():Session[]{try{const value=JSON.parse(localStorage.getItem(KEY)??'[]');return Array.isArray(value)?value.filter(s=>s?.metrics?.session_id&&s?.coaching?.headline&&Number.isFinite(s.metrics.completed_reps)).slice(0,50):[];}catch{return [];}}
export function saveSession(session:Session){const sessions=loadSessions().filter(s=>s.metrics.session_id!==session.metrics.session_id);try{localStorage.setItem(KEY,JSON.stringify([session,...sessions].slice(0,50)));return true;}catch{return false;}}
export function clearSessions(){localStorage.removeItem(KEY);}

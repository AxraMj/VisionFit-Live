export type Landmark = { x: number; y: number; z?: number; visibility?: number; presence?: number };
export type FaultCode = 'INSUFFICIENT_DEPTH' | 'TRACKING_LOST';
export type Telemetry = { session_id: string; exercise: 'Squats'; source: 'demo' | 'camera'; completed_reps: number; target_reps: number; duration_seconds: number; telemetry: { avg_knee_angle_at_depth: number | null; form_faults: { type: FaultCode; occurrences: number }[]; valid_samples: number } };
export type Coaching = { workout_score: number; headline: string; coaching_summary: string; form_adjustments: string[]; recommended_next_exercise: string; provider: 'offline' | 'bedrock' };
export type Session = { date: string; metrics: Telemetry; coaching: Coaching };
export type Snapshot = { reps: number; kneeAngle: number | null; hipAngle: number | null; phase: string; cue: string; tracking: boolean; confidence: number; depth: number | null; faults: number; };
export type Settings = { target: number; audio: boolean; cloudConsent: boolean; mirror: boolean };
export type NativeBridge = { postMessage: (message: string) => void };
declare global { interface Window { VisionFitNative?: NativeBridge; visionfitNativeResponse?: (id: string, result: unknown, error?: string) => void; } }

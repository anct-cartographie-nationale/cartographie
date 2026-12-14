import {
  flushPending,
  type IntegrationRequest,
  receiveRequest,
  type ThrottleEntry,
  throttleKey
} from '@/features/integration/domain';

type Send = (request: IntegrationRequest) => Promise<void>;

type Cancel = () => void;

export type Scheduler = {
  now: () => number;
  schedule: (task: () => Promise<void>, delay: number) => Cancel;
};

export type ThrottleState = Map<string, { entry: ThrottleEntry; cancel?: Cancel }>;

const STATE_KEY = Symbol.for('cartographie.integration-request-throttle');

const globalState = (): ThrottleState => {
  const holder = globalThis as typeof globalThis & { [STATE_KEY]?: ThrottleState };
  holder[STATE_KEY] ??= new Map();
  return holder[STATE_KEY];
};

const timerScheduler: Scheduler = {
  now: () => Date.now(),
  schedule: (task, delay) => {
    const timer = setTimeout(task, delay);
    timer.unref?.();
    return () => clearTimeout(timer);
  }
};

export const throttledIntegrationRequest =
  (send: Send, state: ThrottleState = globalState(), scheduler: Scheduler = timerScheduler) =>
  async (request: IntegrationRequest): Promise<void> => {
    const key = throttleKey(request);
    const current = state.get(key);
    const decision = receiveRequest(current?.entry, request, scheduler.now());

    if (decision.dispatch === 'now') {
      current?.cancel?.();
      state.set(key, { entry: decision.entry });
      await send(request);
      return;
    }

    if (decision.dispatch === 'later') {
      const cancel = scheduler.schedule(async () => {
        const scheduled = state.get(key);
        if (scheduled == null) {
          return;
        }
        const { entry, request: pending } = flushPending(scheduled.entry, scheduler.now());
        state.set(key, { entry });
        if (pending) {
          await send(pending);
        }
      }, decision.at - scheduler.now());
      state.set(key, { entry: decision.entry, cancel });
      return;
    }

    state.set(key, { entry: decision.entry, ...(current?.cancel ? { cancel: current.cancel } : {}) });
  };

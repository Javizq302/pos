import api from './client';

export interface CashSession {
  id: number;
  userId: number;
  openedAt: string;
  openingAmount: number;
  closedAt: string | null;
  expectedCash: number | null;
  countedCash: number | null;
  difference: number | null;
}

export const cashRegisterApi = {
  getActive: () =>
    api.get<CashSession | null>('/cash-register/active').then((r) => r.data),

  open: (openingAmount: number) =>
    api.post<CashSession>('/cash-register/open', { openingAmount }).then((r) => r.data),

  close: (countedCash: number) =>
    api.post<CashSession>('/cash-register/close', { countedCash }).then((r) => r.data),

  anyOpen: () =>
    api.get<(CashSession & { user: { username: string } }) | null>('/cash-register/any-open').then((r) => r.data),
};

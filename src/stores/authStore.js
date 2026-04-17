import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      activeCompany: null,
      activeMember: null,

      login: (user, token) => set({ user, token }),

      logout: () =>
        set({
          user: null,
          token: null,
          activeCompany: null,
          activeMember: null,
        }),

      setUser: (user) => set({ user }),

      setActiveCompany: (company, member) =>
        set({ activeCompany: company, activeMember: member }),

      clearCompany: () => set({ activeCompany: null, activeMember: null }),
    }),
    {
      name: 'ceklog-auth',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        activeCompany: state.activeCompany,
        activeMember: state.activeMember,
      }),
    }
  )
)

export const selectIsAuth = (s) => !!s.token
export const selectIsAdmin = (s) => s.activeMember?.role === 'admin'

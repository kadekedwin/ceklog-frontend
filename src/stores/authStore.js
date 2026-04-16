import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      activeCompany: null,
      activeMember: null,

      get isAuth() {
        return !!get().token
      },
      get isAdmin() {
        return get().activeMember?.role === 'admin'
      },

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
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
)

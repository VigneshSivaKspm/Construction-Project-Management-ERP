import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserRoleId } from '@/config/permissions'

export type ThemeMode = 'light' | 'dark' | 'system'
export type TableDensity = 'compact' | 'comfortable'

interface AppState {
  theme: ThemeMode
  tableDensity: TableDensity
  sidebarCollapsed: boolean
  mobileSidebarOpen: boolean
  activeRoleId: UserRoleId
  activeProjectId: string | 'all'
  activeBranchId: string | 'all'
  activeSiteId: string | 'all'
  searchModalOpen: boolean
  quickCreateOpen: boolean
  setTheme: (theme: ThemeMode) => void
  setTableDensity: (density: TableDensity) => void
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
  setMobileSidebarOpen: (open: boolean) => void
  setActiveRoleId: (roleId: UserRoleId) => void
  setActiveProjectId: (projectId: string | 'all') => void
  setActiveBranchId: (branchId: string | 'all') => void
  setActiveSiteId: (siteId: string | 'all') => void
  setSearchModalOpen: (open: boolean) => void
  setQuickCreateOpen: (open: boolean) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'light',
      tableDensity: 'compact',
      sidebarCollapsed: false,
      mobileSidebarOpen: false,
      activeRoleId: 'super_admin',
      activeProjectId: 'all',
      activeBranchId: 'all',
      activeSiteId: 'all',
      searchModalOpen: false,
      quickCreateOpen: false,
      setTheme: (theme) => set({ theme }),
      setTableDensity: (tableDensity) => set({ tableDensity }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      setMobileSidebarOpen: (mobileSidebarOpen) => set({ mobileSidebarOpen }),
      setActiveRoleId: (activeRoleId) => set({ activeRoleId }),
      setActiveProjectId: (activeProjectId) => set({ activeProjectId, activeSiteId: 'all' }),
      setActiveBranchId: (activeBranchId) => set({ activeBranchId }),
      setActiveSiteId: (activeSiteId) => set({ activeSiteId }),
      setSearchModalOpen: (searchModalOpen) => set({ searchModalOpen }),
      setQuickCreateOpen: (quickCreateOpen) => set({ quickCreateOpen }),
    }),
    {
      name: 'leo-construction-erp-prefs',
      partialize: (state) => ({
        theme: state.theme,
        tableDensity: state.tableDensity,
        sidebarCollapsed: state.sidebarCollapsed,
        activeRoleId: state.activeRoleId,
        activeProjectId: state.activeProjectId,
        activeBranchId: state.activeBranchId,
        activeSiteId: state.activeSiteId,
      }),
    }
  )
)

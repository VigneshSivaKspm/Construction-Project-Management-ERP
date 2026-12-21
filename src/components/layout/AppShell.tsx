import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  BarChart3,
  Bell,
  Boxes,
  Building2,
  Calculator,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  FolderOpen,
  GitPullRequest,
  Handshake,
  HardHat,
  KeyRound,
  LayoutDashboard,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  ShoppingCart,
  Sun,
  Truck,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { BRANDING } from '@/config/branding'
import { NAV_GROUPS } from '@/config/navigation'
import { canAccessModule, getRoleById, ROLES, type UserRoleId } from '@/config/permissions'
import { db } from '@/database/db'
import { useAppStore } from '@/stores/appStore'
import { deriveStockSummaries } from '@/services/business/calculations'
import { cn } from '@/utils/cn'
import { GlobalSearchModal } from './GlobalSearchModal'
import { QuickCreateModal } from './QuickCreateModal'

const ICON_MAP: Record<string, any> = {
  LayoutDashboard,
  Building2,
  Users,
  Calculator,
  HardHat,
  ShoppingCart,
  Boxes,
  UserCheck,
  Handshake,
  Truck,
  Wallet,
  ClipboardCheck,
  ShieldAlert,
  GitPullRequest,
  FolderOpen,
  CalendarDays,
  KeyRound,
  BarChart3,
  Settings,
}

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const {
    theme,
    setTheme,
    sidebarCollapsed,
    toggleSidebar,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    activeRoleId,
    setActiveRoleId,
    activeProjectId,
    setActiveProjectId,
    activeBranchId,
    setActiveBranchId,
    setSearchModalOpen,
    setQuickCreateOpen,
  } = useAppStore()

  const projects = useLiveQuery(() => db.projects.toArray(), [], [])
  const branches = useLiveQuery(() => db.branches.toArray(), [], [])
  const notifications = useLiveQuery(() => db.notifications.toArray(), [], [])
  const requisitions = useLiveQuery(() => db.requisitions.toArray(), [], [])
  const ncrs = useLiveQuery(() => db.ncrs.toArray(), [], [])
  const materials = useLiveQuery(() => db.materials.toArray(), [], [])
  const stockTxns = useLiveQuery(() => db.stockTransactions.toArray(), [], [])

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications])
  const pendingRequisitions = useMemo(
    () => requisitions.filter((r) => r.status === 'Submitted' || r.status === 'Under review').length,
    [requisitions]
  )
  const openNcrs = useMemo(() => ncrs.filter((n) => n.status !== 'Closed').length, [ncrs])
  const lowStockCount = useMemo(() => {
    const summaries = deriveStockSummaries(stockTxns)
    const totals = new Map<string, number>()
    for (const s of summaries) {
      totals.set(s.materialId, (totals.get(s.materialId) ?? 0) + s.closingQty)
    }
    return materials.filter((m) => (totals.get(m.id) ?? 0) <= m.reorderLevel).length
  }, [materials, stockTxns])

  const badgeCounts: Record<string, number> = {
    pendingRequisitions,
    openNcrs,
    lowStockCount,
  }

  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    () => new Set(['overview', 'projects', 'estimation', 'site-ops', 'procurement', 'finance'])
  )

  const [showNotifMenu, setShowNotifMenu] = useState(false)
  const [showRoleMenu, setShowRoleMenu] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    const isDark =
      theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    root.classList.toggle('dark', isDark)
  }, [theme])

  const activeRole = getRoleById(activeRoleId)

  const visibleGroups = useMemo(
    () => NAV_GROUPS.filter((g) => canAccessModule(activeRoleId, g.module)),
    [activeRoleId]
  )

  const currentBreadcrumb = useMemo(() => {
    const path = location.pathname
    for (const g of NAV_GROUPS) {
      for (const item of g.items) {
        const cleanItem = item.path.split('?')[0]
        if (cleanItem === path) {
          return { group: g.label, page: item.label }
        }
      }
    }
    const seg = path.split('/').filter(Boolean)[0] ?? 'Dashboard'
    return { group: 'ERP', page: seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, ' ') }
  }, [location.pathname])

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const isNavItemActive = (itemPath: string) => {
    const [base, qs] = itemPath.split('?')
    if (qs) return location.pathname === base && location.search === `?${qs}`
    return location.pathname === base && !location.search
  }

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => {
    const collapsed = !isMobile && sidebarCollapsed
    return (
      <div className="flex flex-col h-full bg-[var(--sidebar-bg)] text-[var(--sidebar-text)]">
        {/* Brand Header */}
        <div
          className={cn(
            'flex items-center gap-2.5 h-14 border-b border-[var(--sidebar-border)] shrink-0',
            collapsed ? 'justify-center px-2' : 'px-3.5'
          )}
        >
          <img
            src={BRANDING.logoUrl}
            alt={BRANDING.companyName}
            className="h-8 w-8 rounded object-contain bg-white/95 p-0.5 shrink-0"
          />
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-bold leading-tight text-white truncate">
                {BRANDING.shortName}
              </div>
              <div className="text-[10px] text-[var(--sidebar-muted)] truncate">
                {BRANDING.poweredBy}
              </div>
            </div>
          )}
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="p-1 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
          {visibleGroups.map((group) => {
            const Icon = ICON_MAP[group.icon] ?? LayoutDashboard
            const isOpen = expandedGroups.has(group.id)
            return (
              <div key={group.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (collapsed) {
                      navigate(group.items[0].path)
                    } else {
                      toggleGroup(group.id)
                    }
                  }}
                  title={collapsed ? group.label : undefined}
                  className={cn(
                    'w-full flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[11px] font-semibold tracking-wide text-[var(--sidebar-muted)] hover:text-white hover:bg-[var(--sidebar-hover)] transition-colors cursor-pointer',
                    collapsed && 'justify-center'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#F59E0B]/90" />
                  {!collapsed && (
                    <>
                      <span className="truncate flex-1 text-left">{group.label}</span>
                      {isOpen ? (
                        <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 opacity-70" />
                      )}
                    </>
                  )}
                </button>
                {!collapsed && isOpen && (
                  <div className="ml-3 pl-2.5 border-l border-[var(--sidebar-border)] mt-0.5 mb-1.5 space-y-0.5">
                    {group.items.map((item) => {
                      const active = isNavItemActive(item.path)
                      const count = item.badgeKey ? badgeCounts[item.badgeKey] : 0
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => isMobile && setMobileSidebarOpen(false)}
                          className={cn(
                            'flex items-center justify-between gap-2 rounded px-2 py-1 text-[12px] transition-colors',
                            active
                              ? 'bg-[var(--sidebar-active)] text-[#FBBF24] font-semibold'
                              : 'text-slate-300/90 hover:text-white hover:bg-[var(--sidebar-hover)]'
                          )}
                        >
                          <span className="truncate">{item.label}</span>
                          {count > 0 && (
                            <span className="text-[10px] font-semibold px-1.5 rounded-full bg-amber-500/20 text-amber-300 tabular-nums">
                              {count}
                            </span>
                          )}
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        {/* Footer / Developer Credit */}
        <div className="border-t border-[var(--sidebar-border)] px-3 py-2.5 shrink-0 text-[11px]">
          {!collapsed ? (
            <div className="flex flex-col gap-0.5">
              <div className="text-[var(--sidebar-muted)] text-[10px] truncate">
                {BRANDING.productTagline}
              </div>
              <div className="text-slate-300 text-[11px]">
                {BRANDING.developerCreditPrefix}
                <a
                  href={BRANDING.companyWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="legendary-gradient-text font-bold hover:underline"
                >
                  {BRANDING.developerCreditLink}
                </a>
              </div>
            </div>
          ) : (
            <a
              href={BRANDING.companyWebsite}
              target="_blank"
              rel="noopener noreferrer"
              title="Crafted By Legendary One"
              className="legendary-gradient-text font-extrabold text-xs flex justify-center"
            >
              L1
            </a>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-app text-primary-ink">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 transition-[width] duration-200 border-r border-[var(--sidebar-border)]',
          sidebarCollapsed ? 'w-[72px]' : 'w-[260px]'
        )}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[264px] h-full shadow-2xl">
            <SidebarContent isMobile />
          </div>
          <div
            className="flex-1 bg-slate-950/60"
            onClick={() => setMobileSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Application Header */}
        <header className="h-14 shrink-0 bg-surface border-b border-default px-3 sm:px-4 flex items-center justify-between gap-2 z-30">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded hover:bg-surface-elevated text-primary-ink cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleSidebar}
              className="hidden lg:flex p-1.5 rounded hover:bg-surface-elevated text-muted-ink hover:text-primary-ink cursor-pointer"
              aria-label="Toggle sidebar"
            >
              {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-ink truncate hidden sm:block">
                {currentBreadcrumb.group}
              </div>
              <div className="text-[13.5px] font-bold text-primary-ink truncate leading-tight">
                {currentBreadcrumb.page}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-default bg-surface-elevated text-muted-ink hover:text-primary-ink text-xs cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search ERP...</span>
              <kbd className="text-[10px] px-1 rounded bg-surface border border-default font-mono">Ctrl+K</kbd>
            </button>

            {/* Project Selector */}
            <select
              aria-label="Active Project Filter"
              value={activeProjectId}
              onChange={(e) => setActiveProjectId(e.target.value)}
              className="hidden xl:block erp-input py-1 px-2 text-xs w-44"
            >
              <option value="all">All Projects ({projects.length})</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            {/* Branch Selector */}
            <select
              aria-label="Active Branch Filter"
              value={activeBranchId}
              onChange={(e) => setActiveBranchId(e.target.value)}
              className="hidden 2xl:block erp-input py-1 px-2 text-xs w-36"
            >
              <option value="all">All Branches</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code}
                </option>
              ))}
            </select>

            {/* Quick Create */}
            <button
              type="button"
              onClick={() => setQuickCreateOpen(true)}
              className="erp-btn-accent py-1.5 px-2.5 text-xs"
              title="Global Quick Create"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Quick Create</span>
            </button>

            {/* Theme Switcher */}
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-1.5 rounded-md border border-default bg-surface hover:bg-surface-elevated text-primary-ink cursor-pointer"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-[#172B42]" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowNotifMenu((v) => !v)
                  setShowRoleMenu(false)
                }}
                className="relative p-1.5 rounded-md border border-default bg-surface hover:bg-surface-elevated text-primary-ink cursor-pointer"
                title="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-red-600 text-white text-[9.5px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>
              {showNotifMenu && (
                <div className="absolute right-0 top-10 w-80 erp-card shadow-xl z-40 overflow-hidden">
                  <div className="flex items-center justify-between px-3 py-2 border-b border-default bg-surface-elevated">
                    <span className="text-xs font-bold">Notifications ({unreadCount} unread)</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigate('/notifications')
                        setShowNotifMenu(false)
                      }}
                      className="text-[11px] text-[#D97706] hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border)]">
                    {notifications.slice(0, 6).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={async () => {
                          await db.notifications.update(n.id, { read: true })
                          setShowNotifMenu(false)
                          if (n.route) navigate(n.route)
                        }}
                        className={cn(
                          'w-full text-left px-3 py-2 hover:bg-surface-elevated cursor-pointer',
                          !n.read && 'bg-amber-50/40 dark:bg-amber-950/20'
                        )}
                      >
                        <div className="text-xs font-semibold text-primary-ink">{n.title}</div>
                        <div className="text-[11px] text-muted-ink mt-0.5 line-clamp-2">{n.description}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Role / Profile Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowRoleMenu((v) => !v)
                  setShowNotifMenu(false)
                }}
                className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-md border border-default bg-surface hover:bg-surface-elevated cursor-pointer"
              >
                <div className="h-6 w-6 rounded bg-[#172B42] text-[#FBBF24] text-[10px] font-bold flex items-center justify-center shrink-0">
                  {activeRole.defaultUserName.slice(0, 2).toUpperCase()}
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <div className="text-[11px] font-semibold text-primary-ink truncate max-w-[110px]">
                    {activeRole.shortLabel}
                  </div>
                  <div className="text-[9.5px] text-muted-ink truncate max-w-[110px]">
                    {activeRole.readOnly ? 'Read-Only Demo' : 'Demo Session'}
                  </div>
                </div>
              </button>
              {showRoleMenu && (
                <div className="absolute right-0 top-10 w-64 erp-card shadow-xl z-40 overflow-hidden">
                  <div className="px-3 py-2 border-b border-default bg-surface-elevated">
                    <div className="text-xs font-bold text-primary-ink">{activeRole.defaultUserName}</div>
                    <div className="text-[10.5px] text-muted-ink">{activeRole.name} (Frontend Demo Role)</div>
                  </div>
                  <div className="max-h-72 overflow-y-auto p-1.5">
                    {ROLES.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setActiveRoleId(r.id as UserRoleId)
                          setShowRoleMenu(false)
                        }}
                        className={cn(
                          'w-full text-left px-2.5 py-1.5 rounded text-xs cursor-pointer flex items-center justify-between',
                          r.id === activeRoleId
                            ? 'bg-[#172B42] text-white font-semibold dark:bg-[#F59E0B] dark:text-[#101720]'
                            : 'hover:bg-surface-elevated text-primary-ink'
                        )}
                      >
                        <span className="truncate">{r.name}</span>
                        {r.readOnly && <span className="text-[9.5px] opacity-75">RO</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-5">
          {children}
        </main>
      </div>

      <GlobalSearchModal />
      <QuickCreateModal />
    </div>
  )
}

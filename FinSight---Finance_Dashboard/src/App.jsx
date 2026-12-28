import { useState } from 'react'
import { AppProvider } from './context/AppContext'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import ToastContainer from './components/Toast'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Insights from './pages/Insights'
import Overview from './pages/Overview'

function AppInner() {
  const [activePage, setActivePage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')

  const handleSearch = (val) => {
    setGlobalSearch(val)
    if (val.trim()) setActivePage('transactions')
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':    return <Dashboard onNavigate={setActivePage} />
      case 'transactions': return <Transactions globalSearch={globalSearch} />
      case 'insights':     return <Insights />
      case 'overview':     return <Overview onNavigate={setActivePage} />
      default:             return <Dashboard onNavigate={setActivePage} />
    }
  }

  const PAGE_TITLES = {
    dashboard:    'Dashboard',
    transactions: 'Transactions',
    insights:     'Insights',
    overview:     'Overview',
  }

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNav={setActivePage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="main-area">
        <Topbar
          title={PAGE_TITLES[activePage]}
          onMenuClick={() => setSidebarOpen(o => !o)}
          onSearch={handleSearch}
        />
        {renderPage()}
      </div>
      <ToastContainer />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  )
}

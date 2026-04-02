import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import TransactionsList from './pages/TransactionsList'
import TransactionDetail from './pages/TransactionDetail'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TransactionsList />} />
        <Route path="/transactions/:transactionId" element={<TransactionDetail />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}


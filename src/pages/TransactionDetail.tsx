import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChevronLeft, faDollarSign } from '@fortawesome/free-solid-svg-icons'

import { formatDateTimeDetail, parseWalletDate } from '../utils/dateLabels'

import './Wallet.css'

type WalletTransactionType = 'Payment' | 'Credit'
type WalletTransactionStatus = 'Approved' | 'Pending'

type WalletTransaction = {
  id: string
  type: WalletTransactionType
  status: WalletTransactionStatus
  transactionName: string
  transactionDescription: string
  authorizedBy?: string
  dateISO: string
  amount: number
  pointsPercent: number
  iconKey: string
}

type WalletData = {
  maxCardLimit: number
  cardBalance: number
  noPaymentDue: {
    title: string
    message: string
  }
  transactions: WalletTransaction[]
}

function formatCurrency(amount: number) {
  return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

async function loadWalletData(): Promise<WalletData> {
  const url = new URL('../data/wallet.json', import.meta.url).toString()
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed to load wallet.json: ${res.status}`)
  return (await res.json()) as WalletData
}

export default function TransactionDetail() {
  const { transactionId } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState<WalletData | null>(null)

  const now = useMemo(() => new Date(), [])

  useEffect(() => {
    loadWalletData()
      .then(setData)
      .catch(() => setData(null))
  }, [])

  const tx = useMemo(() => {
    if (!data || !transactionId) return null
    return data.transactions.find((t) => t.id === transactionId) ?? null
  }, [data, transactionId])

  if (!tx) {
    return (
      <div className="detailRoot">
        <div className="detailContainer">Loading...</div>
      </div>
    )
  }

  const date = parseWalletDate(tx.dateISO, now)
  const dateTime = formatDateTimeDetail(date)
  const statusText = `Status: ${tx.status}`

  return (
    <div className="detailRoot">
      <div className="detailContainer">
        <div className="detailTopbar">
          <button type="button" className="detailBackBtn" onClick={() => navigate(-1)} aria-label="Back">
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>
        </div>

        <div className="detailAmountWrap">
          <div className="detailTopIcon" aria-hidden="true">
            <FontAwesomeIcon icon={faDollarSign} />
          </div>
          <div className="detailAmount">${formatCurrency(tx.amount)}</div>
          <div className="detailName">{tx.transactionName}</div>
          <div className="detailDateTime">{dateTime}</div>
        </div>

        <div className="statusCard">
          <div className="statusLine1">{statusText}</div>
          <div className="statusDesc">{tx.transactionDescription}</div>
          <div className="statusDivider" aria-hidden="true" />
          <div className="statusTotalRow">
            <span>Total</span>
            <strong>${formatCurrency(tx.amount)}</strong>
          </div>
        </div>
      </div>
    </div>
  )
}


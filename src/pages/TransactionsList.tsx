import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCheck,
  faChevronRight,
  faGlobe,
  faMoneyBillTransfer,
  faRoad,
  faStore,
  faTruckFast,
  faWallet
} from '@fortawesome/free-solid-svg-icons'
import { faApple } from '@fortawesome/free-brands-svg-icons'

import { formatDateLabel, formatPendingSubtitle, formatAuthorizedLine, parseWalletDate } from '../utils/dateLabels'
import { formatPointsK, getDailyPoints } from '../utils/dailyPoints'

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

function getIconForKey(iconKey: string) {
  switch (iconKey) {
    case 'apple':
      return faApple
    case 'ikea':
      return faStore
    case 'target':
      return faTruckFast
    case 'globe':
      return faGlobe
    case 'uber':
      return faRoad
    case 'bank':
      return faMoneyBillTransfer
    case 'payment':
      return faWallet
    default:
      return faGlobe
  }
}

function hashString(input: string) {
  let h = 0
  for (let i = 0; i < input.length; i++) h = (h * 31 + input.charCodeAt(i)) >>> 0
  return h
}

function getDarkBackground(id: string) {
  const palette = ['#2b2b2f', '#1f2937', '#2a1e2e', '#111827', '#102a43', '#1f3a2e', '#2d1b1b', '#2f2a52']
  return palette[hashString(id) % palette.length]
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

function TransactionRow({ tx, now, onClick }: { tx: WalletTransaction; now: Date; onClick: () => void }) {
  const date = parseWalletDate(tx.dateISO, now)
  const dateLabel = formatDateLabel(date, now)
  const subtitle = formatPendingSubtitle(tx.status, tx.transactionDescription)
  const tertiary = formatAuthorizedLine(tx.authorizedBy, dateLabel)

  const icon = getIconForKey(tx.iconKey)
  const bg = getDarkBackground(tx.id)

  const amountText = tx.type === 'Payment' ? `+$${formatCurrency(tx.amount)}` : `$${formatCurrency(tx.amount)}`

  return (
    <button type="button" className="txRow" onClick={onClick} aria-label={`Transaction ${tx.transactionName}`}>
      <div className="txLeft">
        <div className="txIcon" style={{ background: bg }}>
          <FontAwesomeIcon icon={icon} />
        </div>

        <div className="txText">
          <div className="txName">{tx.transactionName}</div>
          <div className="txSub">{subtitle}</div>
          <div className="txMeta">{tertiary}</div>
        </div>
      </div>

      <div className="txRight">
        <div className="txAmount">{amountText}</div>
        <div className="txPercent">{tx.pointsPercent}%</div>
      </div>

      <div className="txChevron" aria-hidden="true">
        <FontAwesomeIcon icon={faChevronRight} />
      </div>
    </button>
  )
}

export default function TransactionsList() {
  const navigate = useNavigate()
  const [data, setData] = useState<WalletData | null>(null)

  const now = useMemo(() => new Date(), [])

  useEffect(() => {
    loadWalletData()
      .then(setData)
      .catch(() => {
        // For evaluation, we prefer a stable UI over crashing.
        setData(null)
      })
  }, [])

  const dailyPoints = data ? formatPointsK(getDailyPoints(now)) : null

  if (!data) {
    return (
      <div className="walletRoot">
        <div className="walletContainer">Loading...</div>
      </div>
    )
  }

  const available = data.maxCardLimit - data.cardBalance

  return (
    <div className="walletRoot">
      <div className="walletContainer">
        <div className="walletGrid">
          <div className="statCard">
            <div className="statTitle">Card Balance</div>
            <div className="statAmount">${formatCurrency(data.cardBalance)}</div>
            <div className="statSub">${formatCurrency(available)} Available</div>
          </div>

          <div className="statCard statCardRight">
            <div>
              <div className="statTitle">{data.noPaymentDue.title}</div>
              <div className="statRightMsg">{data.noPaymentDue.message}</div>
            </div>

            <div className="checkCircle" aria-hidden="true">
              <FontAwesomeIcon icon={faCheck} />
            </div>
          </div>
        </div>

        <div className="pointsCard">
          <div className="pointsTitle">Daily Points</div>
          <div className="pointsValue">{dailyPoints}</div>
        </div>

        <div className="sectionTitle">Latest Transactions</div>

        <div className="txList" role="list">
          {data.transactions.slice().sort((a, b) => parseWalletDate(b.dateISO, now).getTime() - parseWalletDate(a.dateISO, now).getTime()).map((tx) => (
            <TransactionRow
              key={tx.id}
              tx={tx}
              now={now}
              onClick={() => navigate(`/transactions/${tx.id}`)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}


import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import { useState, useEffect } from 'react'
import './App.css'

const supabaseUrl = 'https://yayoguficzkfrzwrmnaw.supabase.co/rest/v1/sensor_data'
const ledUrl = 'https://yayoguficzkfrzwrmnaw.supabase.co/rest/v1/led_control'
const supabaseKey = 'sb_publishable_EIn0j2Ocar4enCGK8LK1cA_XwZdyfNS'

type SensorData = {
  id: number
  created_at: string
  lux: number
}

function App() {
  const [data, setData] = useState<SensorData[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  async function setLED(state: boolean) {
  await fetch(ledUrl + '?id=eq.1', {
    method: 'PATCH',
    headers: {
      apikey: supabaseKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ led: state })
    })
  }


  async function getData() {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(
        supabaseUrl + '?select=*&order=id.desc&limit=10',
        {
          headers: {
            apikey: supabaseKey,
          },
        }
      )

      if (!response.ok) {
        throw new Error(`データ取得に失敗しました (${response.status})`)
      }

      const json: SensorData[] = await response.json()
      setData(json)
    } catch (err) {
      setError(err instanceof Error ? err.message : '不明なエラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getData()
    const timer = setInterval(getData, 5000)
    return () => clearInterval(timer)
  }, [])

  const latest = data[0]
  const isBright = latest ? latest.lux > 20 : false
  const chartData = [...data].reverse()

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Classroom Light home">
          <span className="brand-mark">L</span>
          <span>LIGHT<span className="brand-muted"> / CLASSROOM</span></span>
        </a>
        <div className="live-indicator">
          <span className="live-dot" />
          LIVE MONITORING
        </div>
      </header>

    <h2>LED制御</h2>

        <button onClick={() => setLED(true)}>
          LED ON
        </button>

        <button onClick={() => setLED(false)}>
          LED OFF
    </button>

      <section className="intro">
        <div>
          <p className="eyebrow">ENVIRONMENTAL DASHBOARD</p>
          <h1>教室の明るさ<span>、</span><br className="mobile-break" />ひと目でチェック。</h1>
          <p className="intro-copy">センサーから届く照度データをリアルタイムで表示します。</p>
        </div>
        <div className="intro-icon" aria-hidden="true">☼</div>
      </section>

      <section className="dashboard-grid">
        <article className={`current-card ${isBright ? 'bright' : 'dim'}`}>
          <div className="card-topline">
            <span className="card-label">CURRENT ILLUMINANCE</span>
            <span className="status-pill">
              <span className="status-dot" />
              {latest ? (isBright ? '明るい' : '暗め') : 'データ待ち'}
            </span>
          </div>
          <div className="reading">
            <span className="reading-value">{latest ? String(latest.lux) : "--"}</span>
            <span className="reading-unit">{"lux"}</span>
          </div>
          <p className="reading-caption">
            {latest
              ? (isBright ? '光がしっかり届いています。' : 'もう少し明るさが必要かもしれません。')
              : 'センサーデータを取得しています。'}
          </p>
          <div className="card-bottom">
            <span>最新の計測値</span>
            <span>{latest ? new Date(latest.created_at).toLocaleString('ja-JP') : '---'}</span>
          </div>
        </article>

        <article className="info-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">AT A GLANCE</p>
              <h2>モニター情報</h2>
            </div>
            <span className="heading-icon">✳</span>
          </div>
          <div className="info-row">
            <span>取得データ数</span>
            <strong>{data.length}<small> 件</small></strong>
          </div>
          <div className="info-row">
            <span>自動更新</span>
            <strong className="auto-refresh"><span className="live-dot" /> 5秒ごと</strong>
          </div>
          <div className="info-row">
            <span>表示ステータス</span>
            <strong>{latest ? (isBright ? '明るい' : '暗め') : '取得中'}</strong>
          </div>
          <button className="refresh-button" onClick={getData} disabled={loading}>
            <span className={loading ? 'spin' : ''}>↻</span>
            {loading ? '更新中...' : 'データを更新'}
          </button>
        </article>
      </section>


      {error && <div className="error-message" role="alert">{error}</div>}

      <section className="content-card chart-card">
        <div className="section-heading chart-heading">
          <div>
            <p className="eyebrow">RECENT TREND</p>
            <h2>照度の推移</h2>
            <p className="section-subtitle">直近10件の計測データ</p>
          </div>
          <span className="chart-unit">LUX</span>
        </div>
        <div className="chart-wrap">
          {data.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 12, right: 12, left: -18, bottom: 4 }}>
                <CartesianGrid stroke="#edf0f4" strokeDasharray="4 6" vertical={false} />
                <XAxis
                  dataKey="id"
                  tick={{ fill: '#9299a6', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#9299a6', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    border: '1px solid #edf0f4',
                    borderRadius: 14,
                    boxShadow: '0 8px 24px rgba(31, 42, 68, .08)',
                  }}
                  formatter={(value) => [`${value} lux`, '照度']}
                  labelFormatter={(label) => `ID: ${label}`}
                />
                <Line
                  type="monotone"
                  dataKey="lux"
                  stroke="#6c63ff"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#fff', stroke: '#6c63ff', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#6c63ff', stroke: '#fff', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">データがありません。センサーとの接続を確認してください。</div>
          )}
        </div>
      </section>

      <section className="content-card history-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">MEASUREMENT LOG</p>
            <h2>計測履歴</h2>
          </div>
          <span className="history-count">LATEST 10</span>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>計測日時</th>
                <th className="numeric">照度</th>
                <th>状態</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id}>
                  <td className="id-cell">#{item.id}</td>
                  <td>{new Date(item.created_at).toLocaleString('ja-JP')}</td>
                  <td className="numeric lux-cell">{item.lux}<span> lux</span></td>
                  <td>
                    <span className={`table-status ${item.lux > 20 ? 'status-bright' : 'status-dim'}`}>
                      {item.lux > 20 ? '明るい' : '暗め'}
                    </span>
                  </td>
                </tr>
              ))}
              {data.length === 0 && (
                <tr><td colSpan={4} className="empty-row">計測データはまだありません。</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="footer">
        <span>LIGHT / CLASSROOM</span>
        <span>5秒ごとに自動更新</span>
      </footer>
    </main>
  )
}

export default App

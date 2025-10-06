import { useEffect, useState } from 'react'
import io from 'socket.io-client'

function App() {
  const [socket, setSocket] = useState(null)
  const [result, setResult] = useState(null)
  
  // ✅ Generate unique userId per tab
  const [userId] = useState(() => {
    let id = sessionStorage.getItem('userId')
    if (!id) {
      id = Math.floor(Math.random() * 10000) + 1
      sessionStorage.setItem('userId', id)
    }
    return Number(id)
  })

  // ✅ Randomly select a WebSocket server for this tab
  const [wsUrl] = useState(() => {
    let url = sessionStorage.getItem('wsUrl')
    if (!url) {
      const servers = [
        'http://localhost:4000',
        'http://localhost:4001',
        'http://localhost:4002'
      ]
      url = servers[Math.floor(Math.random() * servers.length)]
      sessionStorage.setItem('wsUrl', url)
    }
    return url
  })

  useEffect(() => {
    const ws = io(wsUrl)

    ws.on('connect', () => {
      console.log(`✅ User ${userId} connected to ${wsUrl}`)
      ws.emit('register', userId)
    })

    ws.on('registered', (data) => {
      console.log('✅ Registered:', data)
    })

    ws.on('submission-result', (data) => {
      console.log('📩 Result received:', data)
      setResult(data)
    })

    setSocket(ws)
    return () => ws.disconnect()
  }, [userId, wsUrl])

  const submitCode = async () => {
    const response = await fetch('http://localhost:3000/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        problemId: 2,
        userId: userId,
        code: 'console.log("Hello World")',
        language: 'javascript'
      })
    })
    const data = await response.json()
    console.log('Submitted:', data)
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h2>User ID: {userId}</h2>
      <p>Connected to: <strong>{wsUrl}</strong></p>
      <button 
        onClick={submitCode}
        style={{ padding: '10px 20px', fontSize: '16px', cursor: 'pointer' }}
      >
        Submit Code
      </button>
      {result && (
        <div style={{ marginTop: '20px', padding: '10px', background: '#f0f0f0' }}>
          <h3>Result:</h3>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  )
}

export default App

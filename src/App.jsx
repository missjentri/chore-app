import { useState, useEffect, useCallback } from 'react'
import './App.css'

const DEFAULT_CHORES = [
  { id: 1, name: 'Clean Room', emoji: '🧹' },
  { id: 2, name: 'Feed Dog', emoji: '🐕' },
  { id: 3, name: 'Wash Dishes', emoji: '🍽️' },
  { id: 4, name: 'Take Out Trash', emoji: '🗑️' },
  { id: 5, name: 'Make Bed', emoji: '🛏️' },
  { id: 6, name: 'Do Homework', emoji: '📚' },
]

const DEFAULT_REWARDS = [
  { id: 1, name: '30 mins Gaming', emoji: '🎮', cost: 3 },
  { id: 2, name: 'Later Bedtime', emoji: '🌙', cost: 5 },
  { id: 3, name: 'Pick a Movie', emoji: '🎬', cost: 4 },
  { id: 4, name: 'Ice Cream Treat', emoji: '🍦', cost: 2 },
  { id: 5, name: 'Trip to the Park', emoji: '🏞️', cost: 6 },
]

function playStarSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = 'sine'
    osc.frequency.setValueAtTime(800, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1)
    osc.frequency.exponentialRampToValueAtTime(1600, ctx.currentTime + 0.2)
    gain.gain.setValueAtTime(0.3, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.3)
  } catch (e) {
    // Audio not supported, silently ignore
  }
}

function playRedeemSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(500, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.15)
    osc.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.3)
    gain.gain.setValueAtTime(0.2, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.4)
  } catch (e) {
    // Audio not supported
  }
}

function App() {
  const [stars, setStars] = useState(() => {
    const saved = localStorage.getItem('chore-stars')
    return saved ? Number(saved) : 0
  })
  const [floatingStars, setFloatingStars] = useState([])
  const [bouncing, setBouncing] = useState(false)
  const [redeemFlash, setRedeemFlash] = useState(null)

  useEffect(() => {
    localStorage.setItem('chore-stars', stars)
  }, [stars])

  const handleChoreComplete = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const id = Date.now() + Math.random()
    const x = rect.left + rect.width / 2
    const y = rect.top

    setFloatingStars((prev) => [...prev, { id, x, y }])
    setTimeout(() => {
      setFloatingStars((prev) => prev.filter((s) => s.id !== id))
    }, 800)

    setStars((prev) => prev + 1)
    setBouncing(true)
    setTimeout(() => setBouncing(false), 300)
    playStarSound()
  }, [])

  const handleRedeem = useCallback((reward) => {
    if (stars >= reward.cost) {
      setStars((prev) => prev - reward.cost)
      setRedeemFlash(reward.id)
      setTimeout(() => setRedeemFlash(null), 600)
      playRedeemSound()
    }
  }, [stars])

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-100 via-purple-50 to-pink-100 pb-12">
      {/* Floating star animations */}
      {floatingStars.map((s) => (
        <span
          key={s.id}
          className="star-animation"
          style={{ left: s.x - 16, top: s.y - 20 }}
        >
          ⭐
        </span>
      ))}

      {/* Header / Star Counter */}
      <header className="sticky top-0 z-10 bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 shadow-lg py-5 px-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white drop-shadow">
            ✨ Chore & Reward
          </h1>
          <div
            className={`flex items-center gap-2 bg-white/90 rounded-full px-5 py-2 shadow-md ${bouncing ? 'star-bounce' : ''}`}
          >
            <span className="text-2xl">⭐</span>
            <span className="text-2xl font-bold text-amber-600">{stars}</span>
            <span className="text-sm font-semibold text-amber-800">Stars</span>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 mt-8 space-y-10">
        {/* Chores Section */}
        <section>
          <h2 className="text-xl font-bold text-purple-700 mb-4 flex items-center gap-2">
            📋 My Chores
            <span className="text-sm font-normal text-gray-500">(+1 ⭐ each)</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {DEFAULT_CHORES.map((chore) => (
              <button
                key={chore.id}
                onClick={handleChoreComplete}
                className="flex flex-col items-center gap-2 bg-white rounded-2xl shadow-md hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-150 p-5 border-2 border-transparent hover:border-purple-300 cursor-pointer"
              >
                <span className="text-4xl">{chore.emoji}</span>
                <span className="font-semibold text-gray-700 text-sm text-center">
                  {chore.name}
                </span>
                <span className="text-xs bg-yellow-100 text-yellow-700 font-bold px-2 py-0.5 rounded-full">
                  +1 ⭐
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Reward Shop Section */}
        <section>
          <h2 className="text-xl font-bold text-green-700 mb-4 flex items-center gap-2">
            🎁 Reward Shop
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DEFAULT_REWARDS.map((reward) => {
              const canAfford = stars >= reward.cost
              return (
                <button
                  key={reward.id}
                  onClick={() => handleRedeem(reward)}
                  disabled={!canAfford}
                  className={`flex items-center gap-4 rounded-2xl shadow-md p-5 transition-all duration-150 border-2 cursor-pointer
                    ${canAfford
                      ? 'bg-white hover:shadow-xl hover:scale-105 active:scale-95 border-transparent hover:border-green-300'
                      : 'bg-gray-100 opacity-50 cursor-not-allowed border-transparent'
                    }
                    ${redeemFlash === reward.id ? 'ring-4 ring-green-400 scale-105' : ''}
                  `}
                >
                  <span className="text-4xl">{reward.emoji}</span>
                  <div className="flex flex-col items-start">
                    <span className="font-semibold text-gray-700">{reward.name}</span>
                    <span className={`text-sm font-bold px-2 py-0.5 rounded-full mt-1 ${canAfford ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-500'}`}>
                      {reward.cost} ⭐
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* Reset button */}
        <div className="text-center pt-4">
          <button
            onClick={() => { setStars(0); localStorage.setItem('chore-stars', 0) }}
            className="text-sm text-gray-400 hover:text-red-400 transition-colors underline cursor-pointer"
          >
            Reset Stars
          </button>
        </div>
      </main>
    </div>
  )
}

export default App

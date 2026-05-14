import { useState, useRef, useEffect } from 'react'
import { beliefData } from './data.js'
import StarfieldBackground from './components/StarfieldBackground'

function App() {
  const [phase, setPhase] = useState('intro')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [imageLoaded, setImageLoaded] = useState(true)
  const [musicEnabled, setMusicEnabled] = useState(false)
  const audioRef = useRef(null)

  useEffect(() => {
    audioRef.current = new Audio('/bgm.mp3')
    audioRef.current.volume = 0.25
    audioRef.current.loop = true
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [])

  const handleStart = () => {
    setPhase('question')
    setCurrentIndex(0)
    setAnswers([])
    if (audioRef.current) {
      audioRef.current.play().catch(() => {})
      setMusicEnabled(true)
    }
  }

  const toggleMusic = () => {
    if (!audioRef.current) return
    if (musicEnabled) {
      audioRef.current.pause()
    } else {
      audioRef.current.play().catch(() => {})
    }
    setMusicEnabled(!musicEnabled)
  }

  const handleAnswer = (answer) => {
    const newAnswers = [...answers, answer]
    setAnswers(newAnswers)

    if (currentIndex < beliefData.questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      setPhase('final')
    }
  }

  const handleImageError = () => {
    setImageLoaded(false)
  }

  const renderIntro = () => (
    <div className="container intro-container">
      <div>
        <h1 className="intro-logo">勇敢去想，坚定去做</h1>
        <p className="intro-subtitle">选择放纵，就是选择走向失败；选择困难，就是选择走向成功</p>
      </div>
      <div className="input-container" onClick={handleStart}>
        <span className="input-text">准备好面对你自己了吗？</span>
        <button className="input-btn" onClick={(e) => { e.stopPropagation(); handleStart(); }}>
          →
        </button>
      </div>
      <p className="intro-brand">Brave Choice</p>
    </div>
  )

  const renderQuestion = () => {
    const question = beliefData.questions[currentIndex]
    const progress = ((currentIndex) / beliefData.questions.length) * 100
    return (
      <div className="question-page" key={currentIndex}>
        <div className="question-header">
          <p className="progress-label">Question {currentIndex + 1} / {beliefData.questions.length}</p>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
        <div className="question-content">
          <p className="question-theme">{question.theme}</p>
          <div className="question-card">
            <p className="question-text-main">{question.text.replace(/回答：是 \/ 否$/, '')}</p>
            <p className="question-text-answer">回答：是 / 否</p>
          </div>
          <div className="btn-group">
            <button className="btn btn-primary" onClick={() => handleAnswer('yes')}>
              是
            </button>
            <button className="btn btn-secondary" onClick={() => handleAnswer('no')}>
              否
            </button>
          </div>
        </div>
      </div>
    )
  }

  const renderFinal = () => (
    <div className="final-wrapper">
      {imageLoaded && (
        <img
          src={beliefData.idolImage.url}
          alt=""
          className="fullscreen-image"
          onError={handleImageError}
        />
      )}
      {imageLoaded && <div className="dark-overlay"></div>}
      {!imageLoaded && <div className="glow-bg"></div>}
      <div className="final-content">
        <p className="final-pretitle">You answered yourself.</p>
        <h1 className="final-title">{beliefData.finalTitle}</h1>
        <p className="final-slogan">{beliefData.finalSlogan}</p>
        <p className="final-message">{beliefData.finalMessage}</p>
      </div>
    </div>
  )

  return (
    <>
      <StarfieldBackground />
      <button
        className={`music-btn ${musicEnabled ? 'music-btn-on' : ''}`}
        onClick={toggleMusic}
        aria-label={musicEnabled ? '关闭音乐' : '开启音乐'}
      >
        {musicEnabled ? '♩' : '♩̸'}
      </button>
      <div className="app">
        {phase === 'intro' && renderIntro()}
        {phase === 'question' && renderQuestion()}
        {phase === 'final' && renderFinal()}
      </div>
    </>
  )
}

export default App
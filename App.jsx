import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity, AlarmClock, ArrowLeftRight, BarChart3, BookOpen, ChevronRight,
  CircleHelp, ClipboardList, Download, Dumbbell, Expand, Home, Menu,
  Monitor, Palette, Play, Plus, RotateCcw, Save, Settings, Shuffle,
  SkipBack, Square, Trophy, Users, Volume2, X, Minus
} from 'lucide-react'
import { getLocal, setLocal } from './storage'

const NAV = [
  ['Timer & Scoreboard', AlarmClock, 'Run class timers and keep score.'],
  ['Randomizer', Shuffle, 'Choose students, partners, numbers, and colors.'],
  ['Team Creator', Users, 'Build random or balanced teams.'],
  ['Tournament Builder', Trophy, 'Create brackets and round-robin schedules.'],
  ['Canva Slides', Monitor, 'Organize your teaching presentations.'],
  ['Soundboard', Volume2, 'Quick gym sounds and signals.'],
  ['Teacher Toolbox', ClipboardList, 'Manage classes and student information.'],
  ['Settings', Settings, 'Customize your PE Hub experience.']
]

const PRESETS = [
  { label: '30 sec', seconds: 30 }, { label: '1 min', seconds: 60 },
  { label: '2 min', seconds: 120 }, { label: '3 min', seconds: 180 },
  { label: '5 min', seconds: 300 }, { label: '10 min', seconds: 600 }
]

function formatTime(total) {
  const safe = Math.max(0, total)
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function playTone(kind = 'beep') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    osc.type = kind === 'buzzer' ? 'sawtooth' : 'sine'
    osc.frequency.value = kind === 'buzzer' ? 125 : kind === 'bell' ? 880 : 660
    gain.gain.setValueAtTime(0.18, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (kind === 'buzzer' ? 0.8 : 0.35))
    osc.start(); osc.stop(ctx.currentTime + (kind === 'buzzer' ? 0.8 : 0.35))
    setTimeout(() => ctx.close(), 1000)
  } catch {}
}

function App() {
  const [page, setPage] = useState('Timer & Scoreboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [timerMode, setTimerMode] = useState('countdown')
  const [duration, setDuration] = useState(180)
  const [remaining, setRemaining] = useState(180)
  const [running, setRunning] = useState(false)
  const [warningSeconds, setWarningSeconds] = useState(10)
  const [flashColor, setFlashColor] = useState('#facc15')
  const [flashSpeed, setFlashSpeed] = useState('Medium')
  const [flashEnabled, setFlashEnabled] = useState(true)
  const [sound, setSound] = useState('buzzer')
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [title, setTitle] = useState('PE CLASS')
  const [teams, setTeams] = useState([
    { name: 'BLUE TEAM', color: '#2563eb', score: 0 },
    { name: 'GOLD TEAM', color: '#eab308', score: 0 }
  ])
  const [showTimer, setShowTimer] = useState(true)
  const [showScoreboard, setShowScoreboard] = useState(true)
  const [fullScreen, setFullScreen] = useState(false)
  const [savedPresets, setSavedPresets] = useState([])
  const [displayBg, setDisplayBg] = useState('#081426')
  const [saved, setSaved] = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    getLocal('settings', {}).then(s => {
      if (s.flashColor) setFlashColor(s.flashColor)
      if (s.warningSeconds != null) setWarningSeconds(s.warningSeconds)
      if (s.displayBg) setDisplayBg(s.displayBg)
      if (s.savedPresets) setSavedPresets(s.savedPresets)
    }).catch(() => {})
    getLocal('teams', null).then(v => v && setTeams(v)).catch(() => {})
  }, [])

  useEffect(() => {
    if (!running) return
    intervalRef.current = setInterval(() => {
      setRemaining(v => {
        if (timerMode === 'stopwatch') return v + 1
        if (v <= 1) {
          setRunning(false)
          if (soundEnabled) playTone(sound)
          return 0
        }
        if (v === warningSeconds + 1 && soundEnabled) playTone('bell')
        return v - 1
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [running, timerMode, soundEnabled, sound, warningSeconds])

  const isWarning = timerMode === 'countdown' && remaining > 0 && remaining <= warningSeconds && running && flashEnabled
  const flashDuration = flashSpeed === 'Slow' ? '1.2s' : flashSpeed === 'Fast' ? '.35s' : flashSpeed === 'Insane' ? '.12s' : '.65s'

  async function saveAll() {
    await setLocal('settings', { flashColor, warningSeconds, displayBg, savedPresets })
    await setLocal('teams', teams)
    setSaved(true); setTimeout(() => setSaved(false), 1800)
  }

  function choosePreset(seconds) {
    setDuration(seconds); setRemaining(seconds); setTimerMode('countdown'); setRunning(false)
  }
  function resetTimer() {
    setRunning(false); setRemaining(timerMode === 'stopwatch' ? 0 : duration)
  }
  function addTeam() {
    if (teams.length >= 6) return
    const palette = ['#16a34a', '#db2777', '#7c3aed', '#ea580c']
    setTeams([...teams, { name: `TEAM ${teams.length + 1}`, color: palette[(teams.length - 2) % palette.length], score: 0 }])
  }
  function updateTeam(i, key, value) {
    setTeams(old => old.map((t, idx) => idx === i ? { ...t, [key]: value } : t))
  }
  function changeScore(i, amount) {
    updateTeam(i, 'score', Math.max(0, Number(teams[i].score || 0) + amount))
  }
  async function enterFullscreen() {
    try {
      const el = document.getElementById('display-area')
      if (!document.fullscreenElement) await el?.requestFullscreen()
      else await document.exitFullscreen()
    } catch {}
  }
  function savePreset() {
    const label = prompt('Name this timer preset (for example: Stations)')
    if (!label) return
    const next = [...savedPresets, { label, seconds: duration }]
    setSavedPresets(next); setLocal('settings', { flashColor, warningSeconds, displayBg, savedPresets: next })
  }

  const activeNav = NAV.find(n => n[0] === page)
  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">PE</div>
          <div><strong>MR. HOWARD'S</strong><span>PE HUB</span></div>
          <button className="icon-button mobile-close" onClick={() => setSidebarOpen(false)}><X size={18}/></button>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          {NAV.map(([label, Icon, desc]) => (
            <button key={label} className={`nav-item ${page === label ? 'active' : ''}`} onClick={() => { setPage(label); setSidebarOpen(false) }} title={desc}>
              <Icon size={19}/><span>{label}</span>{page === label && <ChevronRight size={16} className="nav-chevron"/>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="school-chip"><span className="school-dot"/> MAY OVERBY ELEMENTARY</div>
          <small>Built for movement. Made for learning.</small>
        </div>
      </aside>

      {sidebarOpen && <div className="scrim" onClick={() => setSidebarOpen(false)}/>}
      <main className="main-area">
        <header className="topbar">
          <button className="icon-button menu-button" onClick={() => setSidebarOpen(true)}><Menu size={21}/></button>
          <div className="breadcrumbs"><span>PE HUB</span><ChevronRight size={14}/><strong>{page}</strong></div>
          <div className="top-actions"><span className="local-pill"><span/> SAVED ON THIS DEVICE</span><button className="save-button" onClick={saveAll}><Save size={16}/>{saved ? 'Saved!' : 'Save settings'}</button></div>
        </header>

        <div className="content">
          {page === 'Timer & Scoreboard' ? (
            <>
              <section className="page-heading">
                <div><div className="eyebrow">CLASSROOM CONTROL CENTER</div><h1>Timer & Scoreboard</h1><p>Keep activities moving and the competition friendly.</p></div>
                <button className="primary-button" onClick={enterFullscreen}><Expand size={17}/> Fullscreen display</button>
              </section>

              <div className="display-toolbar">
                <div className="toolbar-left"><span className="live-dot"/> DISPLAY PREVIEW</div>
                <div className="toggle-group">
                  <button className={showTimer ? 'selected' : ''} onClick={() => setShowTimer(!showTimer)}>Timer</button>
                  <button className={showScoreboard ? 'selected' : ''} onClick={() => setShowScoreboard(!showScoreboard)}>Scoreboard</button>
                </div>
              </div>

              <section id="display-area" className={`display-area ${isWarning ? 'warning-flash' : ''}`} style={{'--flash-color': flashColor, '--flash-duration': flashDuration, backgroundColor: isWarning ? undefined : '#05070b'}}>
                <div className="display-topline"><span>MR. HOWARD'S PE</span><span className="display-live">● LIVE DISPLAY</span></div>
                {showTimer && <div className="timer-display">
                  <div className="display-title">{title || 'PE CLASS'}</div>
                  <div className="timer-digits">{formatTime(remaining)}</div>
                  <div className="timer-mode-label">{timerMode === 'countdown' ? 'COUNTDOWN' : 'STOPWATCH'}</div>
                </div>}
                {showScoreboard && <div className="score-grid" style={{gridTemplateColumns: `repeat(${teams.length}, minmax(0, 1fr))`}}>
                  {teams.map((team, i) => <div className="score-card" key={i} style={{'--team-color': team.color}}>
                    <div className="score-team-name">{team.name}</div><div className="score-number">{team.score}</div>
                  </div>)}
                </div>}
                <div className="display-footer">MAY OVERBY ELEMENTARY <span>•</span> PLAY HARD. BE KIND.</div>
              </section>

              <div className="control-grid">
                <section className="panel timer-panel">
                  <div className="panel-heading"><div className="panel-icon blue"><AlarmClock size={18}/></div><div><h2>Timer controls</h2><p>Countdown or stopwatch</p></div></div>
                  <div className="mode-tabs"><button className={timerMode === 'countdown' ? 'active' : ''} onClick={() => {setTimerMode('countdown');setRunning(false);setRemaining(duration)}}>Countdown</button><button className={timerMode === 'stopwatch' ? 'active' : ''} onClick={() => {setTimerMode('stopwatch');setRunning(false);setRemaining(0)}}>Stopwatch</button></div>
                  <label className="field-label">QUICK PRESETS</label>
                  <div className="preset-grid">{PRESETS.map(p => <button key={p.seconds} className={`preset ${duration === p.seconds && timerMode === 'countdown' ? 'chosen' : ''}`} onClick={() => choosePreset(p.seconds)}>{p.label}</button>)}</div>
                  {savedPresets.length > 0 && <><label className="field-label">MY SAVED PRESETS</label><div className="saved-preset-list">{savedPresets.map((p,i)=><button key={i} onClick={()=>choosePreset(p.seconds)}>{p.label} · {formatTime(p.seconds)}</button>)}</div></>}
                  <div className="custom-time"><div><label className="field-label">CUSTOM TIME (MINUTES)</label><input type="number" min="0.1" max="180" step="0.1" value={(duration/60).toString()} onChange={e=>{const n=Math.max(1,Math.round(Number(e.target.value||1)*60));setDuration(n);setRemaining(n)}}/></div><button className="secondary-button" onClick={savePreset}><Plus size={15}/> Save preset</button></div>
                  <div className="timer-actions">
                    <button className="primary-button start-button" onClick={()=>{if(timerMode==='countdown' && remaining===0)setRemaining(duration);setRunning(!running)}}>{running ? <Square size={16} fill="currentColor"/> : <Play size={17} fill="currentColor"/>}{running ? 'Pause' : 'Start'}</button>
                    <button className="secondary-button" onClick={resetTimer}><RotateCcw size={16}/> Reset</button>
                  </div>
                </section>

                <section className="panel score-panel">
                  <div className="panel-heading"><div className="panel-icon gold"><Trophy size={18}/></div><div><h2>Scoreboard controls</h2><p>Manage up to 6 teams</p></div><button className="text-button push-right" onClick={addTeam} disabled={teams.length >= 6}><Plus size={15}/> Add team</button></div>
                  <div className="score-settings">
                    <div><label className="field-label">DISPLAY TITLE</label><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="PE CLASS"/></div>
                  </div>
                  <div className="team-editor">{teams.map((team,i)=><div className="team-row" key={i}>
                    <input className="team-color" aria-label="Team color" type="color" value={team.color} onChange={e=>updateTeam(i,'color',e.target.value)}/>
                    <input className="team-name-input" value={team.name} onChange={e=>updateTeam(i,'name',e.target.value.toUpperCase())}/>
                    <div className="score-stepper"><button onClick={()=>changeScore(i,-1)} aria-label="Subtract point"><Minus size={15}/></button><strong>{team.score}</strong><button onClick={()=>changeScore(i,1)} aria-label="Add point"><Plus size={15}/></button></div>
                    <button className="icon-button reset-score" title="Reset score" onClick={()=>updateTeam(i,'score',0)}><RotateCcw size={15}/></button>
                    {teams.length>2 && <button className="icon-button remove-team" title="Remove team" onClick={()=>setTeams(teams.filter((_,idx)=>idx!==i))}><X size={15}/></button>}
                  </div>)}</div>
                  <button className="reset-all" onClick={()=>setTeams(teams.map(t=>({...t,score:0})))}><RotateCcw size={14}/> Reset all scores</button>
                </section>
              </div>

              <section className="panel display-settings">
                <div className="panel-heading"><div className="panel-icon purple"><Palette size={18}/></div><div><h2>Display & warning settings</h2><p>Customize the gym display</p></div></div>
                <div className="settings-grid">
                  <div><label className="field-label">WARNING PERIOD · FINAL SECONDS</label><input type="number" min="0" max="120" value={warningSeconds} onChange={e=>setWarningSeconds(Math.max(0,Math.min(120,Number(e.target.value))))}/></div>
                  <div><label className="field-label">FLASH COLOR</label><div className="color-input-wrap"><input type="color" value={flashColor} onChange={e=>setFlashColor(e.target.value)}/><code>{flashColor.toUpperCase()}</code></div></div>
                  <div><label className="field-label">FLASH SPEED</label><select value={flashSpeed} onChange={e=>setFlashSpeed(e.target.value)}><option>Slow</option><option>Medium</option><option>Fast</option><option>Insane</option></select></div>
                  <div><label className="field-label">WARNING FLASH</label><button className={`switch-row ${flashEnabled?'on':''}`} onClick={()=>setFlashEnabled(!flashEnabled)}><span className="switch"/>{flashEnabled?'Enabled':'Disabled'}</button></div>
                  <div><label className="field-label">END SOUND</label><select value={sound} onChange={e=>setSound(e.target.value)}><option value="buzzer">Buzzer</option><option value="beep">Beep</option><option value="bell">Bell</option></select></div>
                  <div><label className="field-label">SOUND</label><button className={`switch-row ${soundEnabled?'on':''}`} onClick={()=>setSoundEnabled(!soundEnabled)}><span className="switch"/>{soundEnabled?'On':'Muted'}</button></div>
                  <div className="test-sound-cell"><button className="secondary-button" onClick={()=>playTone(sound)}><Volume2 size={16}/> Test sound</button></div>
                </div>
              </section>
            </>
          ) : (
            <section className="coming-page">
              <div className="coming-icon">{activeNav && React.createElement(activeNav[1], {size:30})}</div>
              <div className="eyebrow">PE HUB WORKSPACE</div>
              <h1>{page}</h1>
              <p>{activeNav?.[2]}</p>
              <div className="coming-card"><div className="coming-status">UP NEXT</div><h3>This section is planned for the next build stage.</h3><p>We’re building PE Hub one tested section at a time. Your data will stay on this device.</p></div>
              <button className="secondary-button" onClick={()=>setPage('Timer & Scoreboard')}><Home size={16}/> Back to Timer & Scoreboard</button>
            </section>
          )}
          <footer className="app-footer"><span>MR. HOWARD'S PE HUB</span><span>LOCAL-FIRST · YOUR DATA STAYS ON THIS DEVICE</span></footer>
        </div>
      </main>
    </div>
  )
}

export default App

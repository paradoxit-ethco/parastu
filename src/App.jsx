import { useEffect, useMemo, useState } from 'react';
import Icon from './components/Icon.jsx';
import { demoLessons } from './data/demoLessons.js';
import { evaluateAnswer, makeLesson } from './lib/learning.js';
import { awardBestScore, totalPracticePoints } from './lib/scoring.js';
import { clearSavedSession, loadSession, loadTheme, saveSession, saveTheme } from './lib/session.js';

const freshSession = () => ({ currentLesson: null, startedTopics: [], completedTopics: [], history: [], scoreLedger: [] });
const starterSession = () => ({
  ...freshSession(),
  currentLesson: { ...demoLessons[0], isDemo: true, userAnswer: '', feedback: null }
});

function statusFor(lesson) {
  if (!lesson) return 'SESSION READY';
  return lesson.feedback ? 'FEEDBACK READY' : 'LESSON IN PROGRESS';
}

function bestScoreForTopic(ledger, topic) {
  const normalize = (value) => String(value ?? '').replace(/\s+/g, ' ').trim().toLocaleLowerCase();
  return ledger?.find((entry) => normalize(entry.topic) === normalize(topic))?.score ?? null;
}

function App() {
  const [session, setSession] = useState(() => loadSession() ?? starterSession());
  const [theme, setTheme] = useState(() => loadTheme());
  const [view, setView] = useState('learn');
  const [topicInput, setTopicInput] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [toast, setToast] = useState('');
  const current = session.currentLesson;

  useEffect(() => {
    saveSession(session);
  }, [session]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#111a16' : '#f5f5f0');
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const completedCount = session.completedTopics.length;
  const practicePoints = totalPracticePoints(session.scoreLedger);
  const currentStage = current?.feedback ? 3 : current ? 2 : 1;

  function startLesson(lesson) {
    const next = { ...lesson, userAnswer: '', feedback: null };
    setSession((previous) => ({
      ...previous,
      currentLesson: next,
      startedTopics: previous.startedTopics.includes(lesson.topic)
        ? previous.startedTopics
        : [...previous.startedTopics, lesson.topic],
      history: [
        { topic: lesson.topic, category: lesson.category, startedAt: new Date().toISOString() },
        ...previous.history.filter((item) => item.topic !== lesson.topic)
      ].slice(0, 8)
    }));
    setTopicInput('');
    setView('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function submitTopic(event) {
    event.preventDefault();
    const lesson = makeLesson(topicInput);
    if (!lesson) {
      setToast('Add a topic to start your learning cycle.');
      return;
    }
    startLesson(lesson);
  }

  function updateAnswer(value) {
    setSession((previous) => previous.currentLesson
      ? { ...previous, currentLesson: { ...previous.currentLesson, userAnswer: value } }
      : previous);
  }

  function submitAnswer(event) {
    event.preventDefault();
    if (!current) return;
    const answer = current.userAnswer?.trim() ?? '';
    if (answer.length < 3) {
      setToast('Write a little more before asking for feedback.');
      return;
    }
    const feedback = evaluateAnswer(answer);
    setSession((previous) => {
      const lesson = previous.currentLesson;
      if (!lesson) return previous;
      const scoreResult = awardBestScore(previous.scoreLedger, lesson.topic, feedback.score);
      const completedTopics = previous.completedTopics.includes(lesson.topic)
        ? previous.completedTopics
        : [...previous.completedTopics, lesson.topic];
      return {
        ...previous,
        completedTopics,
        scoreLedger: scoreResult.ledger,
        currentLesson: {
          ...lesson,
          userAnswer: answer,
          feedback: { ...feedback, pointsAwarded: scoreResult.pointsAwarded, bestScore: scoreResult.bestScore }
        },
        history: [
          { topic: lesson.topic, category: lesson.category, completedAt: new Date().toISOString() },
          ...previous.history.filter((item) => item.topic !== lesson.topic)
        ].slice(0, 8)
      };
    });
    setToast('Your reflection is saved in this browser.');
  }

  function signOut() {
    clearSavedSession();
    setSession(freshSession());
    setView('learn');
    setShowLogout(false);
    setToast('Signed out. Browser-local practice data has been cleared.');
  }

  function resetSession() {
    clearSavedSession();
    setSession(freshSession());
    setView('learn');
    setToast('Session cleared. Your demo lesson library is still here.');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#learn" onClick={(event) => { event.preventDefault(); setView('learn'); }} aria-label="Parastu home">
          <span className="brand-mark"><span>p</span><i /></span>
          <span className="brand-copy"><strong>parastu</strong><small>LEARNING STUDIO</small></span>
        </a>

        <button className="new-lesson-button" onClick={() => { setView('learn'); document.querySelector('#topic-input')?.focus(); }}>
          <Icon name="plus" size={17} />
          <span>New learning cycle</span>
          <kbd>↵</kbd>
        </button>

        <div className="sidebar-group-label">YOUR SPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <button className={`nav-link ${view === 'learn' ? 'active' : ''}`} onClick={() => setView('learn')}>
            <Icon name="book" /><span>Learning room</span>{view === 'learn' && <span className="nav-dot" />}
          </button>
          <button className={`nav-link ${view === 'library' ? 'active' : ''}`} onClick={() => setView('library')}>
            <Icon name="compass" /><span>Demo library</span><span className="nav-count">{demoLessons.length}</span>
          </button>
          <button className={`nav-link ${view === 'progress' ? 'active' : ''}`} onClick={() => setView('progress')}>
            <Icon name="activity" /><span>Your progress</span>
          </button>
        </nav>

        <div className="sidebar-rule" />
        <div className="sidebar-group-label sidebar-library-label">PICK UP A THREAD</div>
        <div className="sidebar-lessons">
          {demoLessons.map((lesson, index) => (
            <button className={`sidebar-lesson ${current?.id === lesson.id ? 'selected' : ''}`} key={lesson.id} onClick={() => startLesson({ ...lesson, isDemo: true })}>
              <span className={`lesson-index index-${index + 1}`}>0{index + 1}</span>
              <span className="sidebar-lesson-text"><strong>{lesson.topic}</strong><small>{lesson.category.toLowerCase()} · {lesson.duration}</small></span>
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="offline-card">
            <span className="offline-icon"><Icon name="zap" size={15} /></span>
            <div><strong>Demo mode</strong><small>Ready when you are</small></div>
            <span className="online-dot" />
          </div>
          <div className="sidebar-user">
            <div className="user-avatar">A</div>
            <div className="user-copy"><strong>Local profile</strong><small>Demo data only</small></div>
            <button className="icon-button small" title="Help" aria-label="Open help" onClick={() => setShowHelp(true)}><Icon name="help" size={17} /></button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>PARASTU</span><Icon name="chevronRight" size={14} /><strong>{view === 'learn' ? 'Learning room' : view === 'library' ? 'Demo library' : 'Your progress'}</strong></div>
          <div className="topbar-actions">
            <div className={`status-pill ${current?.feedback ? 'is-done' : ''}`}><span />{statusFor(current)}</div>
            <button className="utility-button theme-toggle" onClick={() => setTheme((value) => value === 'dark' ? 'light' : 'dark')} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} /><span>{theme === 'dark' ? 'Light' : 'Dark'}</span></button>
            <button className="utility-button logout-button" onClick={() => setShowLogout(true)} title="Sign out of this browser" aria-label="Sign out of this browser"><Icon name="logout" size={16} /><span>Sign out</span></button>
            <button className="help-button" onClick={() => setShowHelp(true)} title="How it works" aria-label="Open help"><Icon name="help" size={16} /><span>How it works</span></button>
            <button className="reset-button" onClick={resetSession} title="Reset this browser session" aria-label="Reset this browser session"><Icon name="reset" size={16} /><span>Reset</span></button>
          </div>
        </header>

        <div className="content-frame">
          {view === 'learn' && (
            <LearningView
              current={current}
              stage={currentStage}
              topicInput={topicInput}
              setTopicInput={setTopicInput}
              onSubmitTopic={submitTopic}
              onStart={startLesson}
              onAnswer={updateAnswer}
              onSubmitAnswer={submitAnswer}
              onOpenLibrary={() => setView('library')}
            />
          )}
          {view === 'library' && <LibraryView onStart={startLesson} onBack={() => setView('learn')} />}
          {view === 'progress' && <ProgressView session={session} completedCount={completedCount} practicePoints={practicePoints} onExplore={() => setView('library')} />}
        </div>
        <footer className="page-footer"><span>PARASTU · LEARN BY TEACHING</span><span>DEMO SESSION <i /></span></footer>
      </main>

      {showHelp && <HelpDialog onClose={() => setShowHelp(false)} />}
      {showLogout && <SignOutDialog onCancel={() => setShowLogout(false)} onConfirm={signOut} />}
      {toast && <div className="toast" role="status"><Icon name="check" size={16} />{toast}</div>}
    </div>
  );
}

function LearningView({ current, stage, topicInput, setTopicInput, onSubmitTopic, onStart, onAnswer, onSubmitAnswer, onOpenLibrary }) {
  return (
    <>
      <section className="hero-section">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" />A BETTER WAY TO PRACTICE</div>
          <h1>Learn it twice.<br /><em>Know it deeply.</em></h1>
          <p>Take the teacher’s seat. Challenge your own explanation. Find out what you really understand.</p>
          <form className="topic-form" onSubmit={onSubmitTopic}>
            <Icon name="sparkles" size={18} />
            <input id="topic-input" value={topicInput} onChange={(event) => setTopicInput(event.target.value)} placeholder="What would you like to learn?" maxLength={120} aria-label="Enter a topic to learn" />
            <button type="submit" aria-label="Start a learning cycle"><Icon name="arrowRight" size={18} /></button>
          </form>
          <div className="hero-caption"><span className="caption-dot" />No account or API key needed <span className="caption-separator">·</span> Your session stays in this browser</div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-topline"><span>THE PARASTU METHOD</span><span>01 — 03</span></div>
          <div className="art-orbit orbit-outer"><span className="orbit-point point-one" /><span className="orbit-point point-two" /></div>
          <div className="art-orbit orbit-inner" />
          <div className="art-core"><span className="core-mark">p</span><span className="core-label">understanding<br />in motion</span></div>
          <div className="art-step step-teach"><span className="art-step-icon lime"><Icon name="book" size={15} /></span><span><b>01</b> Teach it</span></div>
          <div className="art-step step-question"><span className="art-step-icon dark"><Icon name="message" size={15} /></span><span><b>02</b> Question it</span></div>
          <div className="art-step step-reflect"><span className="art-step-icon cream"><Icon name="target" size={15} /></span><span><b>03</b> Make it yours</span></div>
          <div className="art-note">A concept becomes clearer<br />when you can explain it.</div>
        </div>
      </section>

      <section className="quick-start-row">
        <div className="quick-label"><span className="quick-symbol"><Icon name="zap" size={14} /></span><div><strong>Try a guided example</strong><small>Choose a demo to jump in</small></div></div>
        <div className="quick-pills">
          {demoLessons.map((lesson, index) => (
            <button key={lesson.id} className={`quick-pill quick-${index + 1}`} onClick={() => onStart({ ...lesson, isDemo: true })}>
              <span className="pill-mark">{index === 0 ? '◌' : index === 1 ? '⌘' : '↗'}</span>{lesson.topic}<Icon name="arrowUpRight" size={13} />
            </button>
          ))}
        </div>
      </section>

      <div className="section-heading">
        <div><div className="section-kicker">YOUR LEARNING CYCLE</div><h2>{current ? current.topic : 'Start with a question'}</h2></div>
        <div className="cycle-progress" aria-label={`Step ${stage} of 3`}>
          {[1, 2, 3].map((number) => <span key={number} className={`progress-step ${number <= stage ? 'done' : ''}`}><i>{number < stage ? <Icon name="check" size={11} /> : `0${number}`}</i><b>{number === 1 ? 'Teacher' : number === 2 ? 'Student' : 'You'}</b></span>)}
        </div>
      </div>

      {current ? (
        <div className="learning-grid">
          <TeacherCard current={current} />
          <PracticeCard current={current} onAnswer={onAnswer} onSubmit={onSubmitAnswer} onOpenLibrary={onOpenLibrary} />
        </div>
      ) : (
        <div className="empty-start-card">
          <div className="empty-illustration"><span /><Icon name="lightbulb" size={24} /></div>
          <div><div className="section-kicker">READY WHEN YOU ARE</div><h3>Every good session starts with a question.</h3><p>Pick a demo lesson above or type a topic you’re curious about. Parastu will guide the rest.</p></div>
          <button className="text-action" onClick={onOpenLibrary}>Explore the demo library <Icon name="arrowRight" size={16} /></button>
        </div>
      )}
      <div className="learning-note"><Icon name="sparkles" size={15} /><span>The loop is simple: explain, question, reflect. Each pass makes the idea more yours.</span><span className="note-tag">HOW PARASTU WORKS</span></div>
    </>
  );
}

function TeacherCard({ current }) {
  return (
    <article className="lesson-card">
      <div className="card-topline"><div className="role-label"><span className="role-number">01</span><span className="role-icon teacher"><Icon name="graduation" size={16} /></span><span>THE TEACHER</span></div><div className="lesson-meta"><span><Icon name="clock" size={14} />{current.duration ?? '3 min'}</span><i />{current.category}</div></div>
      <div className="lesson-intro">{current.intro}</div>
      <div className="lesson-copy">{current.teacher.map((paragraph, index) => <p key={`${current.id}-${index}`}>{paragraph}</p>)}</div>
      <div className="teacher-footer"><span className="mini-spark"><Icon name="sparkles" size={14} /></span><span>Teach it in your own words before moving on.</span><span className="footer-line" /></div>
    </article>
  );
}

function PracticeCard({ current, onAnswer, onSubmit, onOpenLibrary }) {
  const [questionsOpen, setQuestionsOpen] = useState(true);
  return (
    <aside className="practice-column">
      <section className="question-card">
        <div className="card-topline question-topline"><div className="role-label"><span className="role-number">02</span><span className="role-icon student"><Icon name="message" size={15} /></span><span>THE STUDENT</span></div><span className="question-count">{current.questions?.length ?? 0} QUESTIONS</span></div>
        <p className="question-lead">A curious learner would ask…</p>
        <button className="question-toggle" onClick={() => setQuestionsOpen((open) => !open)} aria-expanded={questionsOpen}><span>Challenge the idea</span><Icon name="chevronDown" size={15} className={questionsOpen ? 'rotated' : ''} /></button>
        {questionsOpen && <div className="question-list">{current.questions?.map((question, index) => <div className="question-item" key={`${current.id}-q-${index}`}><span>0{index + 1}</span><p>{question}</p></div>)}</div>}
        <div className="challenge-block"><div className="challenge-label"><span className="challenge-dot" />YOUR CHALLENGE</div><p>{current.challenge}</p></div>
      </section>

      <section className="answer-card">
        <div className="answer-heading"><span className="role-icon learner"><Icon name="target" size={15} /></span><div><div className="section-kicker">03 · YOUR TURN</div><h3>Put it in your words.</h3></div></div>
        <p className="answer-prompt">Try an answer. The demo evaluator will offer a practical next step.</p>
        <form onSubmit={onSubmit}>
          <label className="sr-only" htmlFor="answer-input">Your answer</label>
          <textarea id="answer-input" value={current.userAnswer ?? ''} onChange={(event) => onAnswer(event.target.value)} placeholder="Start with what you understand…" rows={4} />
          <div className="answer-form-bottom"><span>{(current.userAnswer ?? '').trim().split(/\s+/).filter(Boolean).length} words</span><button type="submit" className="submit-answer">Get feedback <Icon name="arrowRight" size={15} /></button></div>
        </form>
        {current.feedback && <div className="feedback-panel" role="status">
          <div className="feedback-header"><span className="feedback-check"><Icon name="check" size={14} /></span><strong>{current.feedback.title}</strong><span className="feedback-label">DEMO FEEDBACK</span></div>
          <p>{current.feedback.summary}</p>
          <div className="score-result"><div><span>PRACTICE SCORE</span><strong>{current.feedback.score}<small> / 100</small></strong></div><p>{current.feedback.pointsAwarded > 0 ? `+${current.feedback.pointsAwarded} points added to your best for this topic.` : `No new points; your best remains ${current.feedback.bestScore}/100.`}</p></div>
          <div className="next-step"><span>NEXT STEP</span><p>{current.feedback.nextStep}</p></div>
          <button className="feedback-link" onClick={onOpenLibrary}>Try another topic <Icon name="arrowRight" size={14} /></button>
        </div>}
      </section>
    </aside>
  );
}

function LibraryView({ onStart, onBack }) {
  return (
    <section className="library-view">
      <div className="page-title-row"><div><div className="eyebrow"><span className="eyebrow-line" />A PLACE TO BEGIN</div><h1>Curiosity, <em>in practice.</em></h1><p>Three short demos to show you how Parastu turns a topic into a learning cycle.</p></div><button className="subtle-button" onClick={onBack}><Icon name="arrowRight" size={15} />Back to learning room</button></div>
      <div className="library-grid">{demoLessons.map((lesson, index) => <article className={`library-card library-card-${index + 1}`} key={lesson.id}><div className="library-card-top"><span className="library-number">0{index + 1}</span><span className="category-tag">{lesson.category}</span><span className="duration-tag"><Icon name="clock" size={13} />{lesson.duration}</span></div><div className="library-visual"><span className="visual-ring ring-one" /><span className="visual-ring ring-two" /><span className="visual-symbol">{index === 0 ? '☾' : index === 1 ? '↻' : '↗'}</span><span className="visual-label">{lesson.level}</span></div><div className="library-card-copy"><div className="library-intro">{lesson.intro}</div><h2>{lesson.topic}</h2><p>{lesson.teacher[0]}</p><button className="start-card-button" onClick={() => onStart({ ...lesson, isDemo: true })}>Start this lesson <Icon name="arrowRight" size={16} /></button></div></article>)}</div>
      <div className="library-custom"><div className="custom-icon"><Icon name="sparkles" size={19} /></div><div><strong>Have another question?</strong><p>Head back to the learning room and type any topic to create a guided demo.</p></div><button onClick={onBack}>Make your own <Icon name="arrowRight" size={15} /></button></div>
    </section>
  );
}

function ProgressView({ session, completedCount, practicePoints, onExplore }) {
  const recent = session.history.filter((entry) => entry.completedAt || session.completedTopics.includes(entry.topic));
  return (
    <section className="progress-view">
      <div className="page-title-row"><div><div className="eyebrow"><span className="eyebrow-line" />YOUR PRACTICE, AT A GLANCE</div><h1>Small steps.<br /><em>Real understanding.</em></h1><p>Your learning reflections are kept in this browser, just for you.</p></div><div className="progress-orbit"><span className="progress-orbit-core"><Icon name="activity" size={25} /></span><i /><i /><i /></div></div>
      <div className="stats-grid"><div className="stat-card"><span className="stat-icon lime"><Icon name="compass" size={18} /></span><span className="stat-label">TOPICS STARTED</span><strong>{session.startedTopics.length}</strong><small>Ideas you’ve explored</small></div><div className="stat-card"><span className="stat-icon mint"><Icon name="check" size={18} /></span><span className="stat-label">REFLECTIONS SAVED</span><strong>{completedCount}</strong><small>Answers you’ve practiced</small></div><div className="stat-card"><span className="stat-icon forest"><Icon name="sparkles" size={18} /></span><span className="stat-label">PRACTICE POINTS</span><strong>{practicePoints}</strong><small>Best score saved per topic</small></div><div className="stat-card stat-highlight"><span className="stat-icon forest"><Icon name="target" size={18} /></span><span className="stat-label">CURRENT FOCUS</span><strong className="focus-stat">{session.currentLesson?.topic ?? 'Choose a topic'}</strong><small>{session.currentLesson?.feedback ? 'Feedback ready to revisit' : session.currentLesson ? 'Your cycle is in progress' : 'Ready for a fresh question'}</small></div></div>
      <div className="history-card"><div className="history-heading"><div><div className="section-kicker">RECENT PRACTICE</div><h2>Your learning trail</h2></div><button className="text-action" onClick={onExplore}>Explore lessons <Icon name="arrowRight" size={15} /></button></div>{recent.length ? <div className="history-list">{recent.map((item, index) => { const best = bestScoreForTopic(session.scoreLedger, item.topic); return <div className="history-row" key={`${item.topic}-${index}`}><span className="history-check"><Icon name="check" size={15} /></span><div><strong>{item.topic}</strong><small>{item.category?.toLowerCase() ?? 'guided practice'} · reflection saved</small></div><span className="history-status">{best === null ? 'PRACTICED' : `BEST ${best}/100`}</span></div>; })}</div> : <div className="history-empty"><span className="history-empty-icon"><Icon name="book" size={19} /></span><div><strong>Your first reflection is waiting.</strong><p>Finish a short learning cycle and your answer will appear here.</p></div><button onClick={onExplore}>Browse demo topics <Icon name="arrowRight" size={15} /></button></div>}</div>
      <div className="privacy-note"><Icon name="check" size={16} /><span>Browser-local only. Your answers and scores stay on this device and are never sent to a server; repeat attempts keep only each topic’s best score.</span></div>
    </section>
  );
}

function HelpDialog({ onClose }) {
  const commands = useMemo(() => [
    { command: '/teach', description: 'Type a topic in the box to start a lesson.' },
    { command: '/answer', description: 'Write your answer in the practice card.' },
    { command: '/status', description: 'See the current state in the top-right status.' },
    { command: '/reset', description: 'Clear this browser session with the Reset button.' },
    { command: 'Scoring', description: 'Earn up to 100 points for a complete explanation, example, reasoning, and a limitation; only a topic’s best score counts.' },
    { command: 'Sign out', description: 'Clear browser-local practice data. This demo has no real account authentication.' },
    { command: '/help', description: 'Open these instructions with How it works.' }
  ], []);
  return (
    <div className="dialog-scrim" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="help-dialog" role="dialog" aria-modal="true" aria-labelledby="help-title">
        <div className="dialog-top"><span className="dialog-icon"><Icon name="help" size={20} /></span><button className="icon-button" onClick={onClose} aria-label="Close help"><Icon name="close" size={19} /></button></div>
        <div className="section-kicker">A QUICK GUIDE</div><h2 id="help-title">The Telegram flow,<br /><em>made for the web.</em></h2><p className="dialog-copy">Parastu keeps the same teacher–student–learner rhythm, without needing a bot token or account.</p>
        <div className="help-command-list">{commands.map((item) => <div className="help-command" key={item.command}><code>{item.command}</code><span>{item.description}</span></div>)}</div>
        <div className="dialog-foot"><span><span className="caption-dot" />Demo mode is active</span><button className="submit-answer" onClick={onClose}>Got it <Icon name="check" size={15} /></button></div>
      </section>
    </div>
  );
}

function SignOutDialog({ onCancel, onConfirm }) {
  return (
    <div className="dialog-scrim" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel(); }}>
      <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="signout-title">
        <div className="dialog-top"><span className="dialog-icon"><Icon name="logout" size={19} /></span><button className="icon-button" onClick={onCancel} aria-label="Close sign-out dialog"><Icon name="close" size={19} /></button></div>
        <div className="section-kicker">LOCAL DEMO PROFILE</div>
        <h2 id="signout-title">Sign out of this browser?</h2>
        <p className="dialog-copy">Parastu does not have real account authentication. Signing out clears this browser’s saved answers, lesson history, and practice scores, then returns to an empty guest workspace. Your light/dark preference stays saved. This is not a secure account logout.</p>
        <div className="dialog-foot"><button className="cancel-button" onClick={onCancel}>Keep practicing</button><button className="sign-out-confirm" onClick={onConfirm}><Icon name="logout" size={15} />Clear data &amp; sign out</button></div>
      </section>
    </div>
  );
}

export default App;

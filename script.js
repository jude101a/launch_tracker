/* ---------------------------------------------------------
   RealKudu Launch Log — data + rendering
--------------------------------------------------------- */

const START_DATE = new Date('2026-08-04T00:00:00');
const LAUNCH_DATE = new Date('2026-09-17T00:00:00');

const PHASES = [
  { id:'p0', code:'P0', title:'Security Lockdown',        range:'Day 1' },
  { id:'p1', code:'P1', title:'Backend Completion',        range:'Days 2–15' },
  { id:'p2', code:'P2', title:'App Integration & Polish',  range:'Days 16–27' },
  { id:'p3', code:'P3', title:'Integration, QA & Compliance', range:'Days 28–33' },
  { id:'p4', code:'P4', title:'Beta & Bug Fixing',         range:'Days 34–37' },
  { id:'p5', code:'P5', title:'Production Deploy & Store Submission', range:'Days 38–42' },
  { id:'p6', code:'P6', title:'Launch Week',               range:'Days 43–45' },
];

// day: 1-45, phase: phase id, title, tasks: [], milestone: bool, critical: bool (danger/urgent), launch: bool
const DAYS = [
  { day:1, phase:'p0', critical:true, milestone:true, title:'Security lockdown', tasks:[
    'Rotate DB password, JWT secret, Paystack keys, SMTP/email passwords, and OneSignal key',
    "Move every secret to Render's Environment Variables — never a committed .env again",
    'Strip .env from git history on both repos (git filter-repo) and force-push',
    'Confirm the Firebase service account key was never committed; rotate it anyway as a precaution',
  ]},
  { day:2, phase:'p1', title:'Kick off the slow stuff', tasks:[
    'Submit Paystack business verification for live-mode keys — this queues for days, start now',
    'Create a Google Play Console account; start Apple Developer enrollment if shipping iOS',
    'Stand up a Sentry (or similar) project for error tracking on both apps',
  ]},
  { day:3, phase:'p1', title:'Clear the dead weight', tasks:[
    'Delete duplicate files: sellerModel.js, notifications.service.js vs notification.service.js, empty webhook.service.js, empty transaction.model.js',
    'Pick one canonical property controller (property.controller.js vs property.listing.controller.js) and remove the other',
    "Note the decision in the README so it doesn't reappear",
  ]},
  { day:4, phase:'p1', title:'Migrate escrow off Mongo', tasks:[
    "Rewrite escrow.service.js to use escrow.repository.js's Postgres queries instead of Mongoose",
    'Replace every Mongo-style `_id` / nested reference with the real Postgres column names',
    'Add an escrow status-transition test: pending → held → released',
  ]},
  { day:5, phase:'p1', title:'Migrate transfers off Mongo', tasks:[
    "Rewrite transfer.service.js against transfer.repository.js's Postgres layer",
    'Implement transfer.controller.js — currently an empty file',
    "Add endpoints: initiate transfer, get transfer status, list a seller's transfers",
  ]},
  { day:6, phase:'p1', title:'Wire transfers into the API', tasks:[
    'Write transfer.routes.js — currently empty — and mount it in app.js / routes/index.js',
    'Add Joi validation and auth/role middleware to every transfer route',
    "Smoke-test a transfer call end-to-end against Paystack's test transfer API",
  ]},
  { day:7, phase:'p1', title:'Build the seller wallet', tasks:[
    'Implement wallet.service.js — currently an empty file',
    'Track balance, pending payouts, and a ledger entry per escrow release and commission deduction',
    'Expose a GET /wallet endpoint for sellers to check balance and history',
  ]},
  { day:8, phase:'p1', milestone:true, title:'Payout path works end to end', tasks:[
    'Run one full local test: escrow release → commission split → transfer → wallet ledger entry',
    'Write an integration test that covers that whole chain',
    "Fix whatever breaks — this is the platform's core promise to sellers",
  ]},
  { day:9, phase:'p1', title:'Give images somewhere real to live', tasks:[
    "Add multer + Firebase Storage upload handling to images.controller.js — Render's disk is ephemeral, nothing survives a redeploy",
    'Store the storage URL and file metadata on the images model',
    'Validate file type and size server-side',
  ]},
  { day:10, phase:'p1', title:'Connect photos to listings', tasks:[
    'Wire the new upload endpoint into property, house, and estate creation flows',
    'Test creating a listing with multiple photos end to end',
    "Confirm old or broken image references don't 500 the listing endpoints",
  ]},
  { day:11, phase:'p1', title:'Decide what actually ships', tasks:[
    'For each commented-out route (land-property, apartment, house-for-sale) — re-enable and fix it, or formally cut it from MVP scope',
    'Update routes/index.js to remove dead imports either way',
    'Write down the final MVP feature list so scope stops drifting',
  ]},
  { day:12, phase:'p1', title:'Give listings a gatekeeper', tasks:[
    'Add pending/approved/rejected status to property, house, and estate records',
    'Add admin endpoints to approve or reject a listing',
    'Add a seller KYC status field and an admin review endpoint for it',
  ]},
  { day:13, phase:'p1', milestone:true, title:'Backend feature freeze', tasks:[
    'No new backend features after today — only fixes from here',
    'Update src/docs/openapi.js so the docs match what actually exists',
    'Skim every route file once more for anything still pointing at Mongo',
  ]},
  { day:14, phase:'p1', title:'Test the money paths', tasks:[
    'Unit-test payment.controller.js — initialize, verify, refund',
    'Unit-test webhook.controller.js — signature verification and duplicate-event handling',
    'Unit-test the transfer chain built this week',
  ]},
  { day:15, phase:'p1', milestone:true, title:'Automate the safety net', tasks:[
    'Add GitHub Actions: lint + test on every push, both repos',
    'Add a post-deploy smoke test that hits /health',
    'Backend phase closes today — everything downstream depends on this holding steady',
  ]},
  { day:16, phase:'p2', title:'Map the app to reality', tasks:[
    'Walk every Flutter screen against the real backend endpoints — flag anything calling a renamed or removed route',
    'Pay special attention to transfer, wallet, and image-upload — all rebuilt this week',
    'List every mismatch before touching code',
  ]},
  { day:17, phase:'p2', title:'Fix what broke', tasks:[
    'Update GetX controllers/repositories for the new multipart image-upload endpoint',
    'Fix any calls still shaped for the old Mongo-style payloads',
    'Re-test property creation with photos from the app',
  ]},
  { day:18, phase:'p2', title:'Get sellers paid, for real', tasks:[
    'Verify the Paystack Flutter checkout flow against /api/payments/initialize and /verify/:reference',
    'Handle pending, failed, and success states explicitly in the UI — no silent failures on payment',
    'Test with a real Paystack test card, not a mock',
  ]},
  { day:19, phase:'p2', title:"Buyer's journey, wired up", tasks:[
    'Connect inspection scheduling and contract-signing screens to the purchase-process endpoints',
    'Confirm signed-contract document upload actually reaches the backend',
    'Walk the full buyer journey once, screen by screen',
  ]},
  { day:20, phase:'p2', title:'Seller dashboard', tasks:[
    'Build or verify: wallet balance, payout history, KYC submission screen',
    "Surface transfer status (pending / in-flight / paid) clearly — sellers will ask",
    "Handle the empty state before a seller's first sale",
  ]},
  { day:21, phase:'p2', title:'Notifications, both directions', tasks:[
    'Verify OneSignal/Firebase push registration: device → backend → delivery, end to end',
    'Add in-app notification badges for payment and transfer status changes',
    'Test on a real device, not just an emulator',
  ]},
  { day:22, phase:'p2', title:'Handle things going wrong', tasks:[
    'Audit every screen for loading, empty, and error states — no blank screens on failure',
    'Add retry logic for flaky network calls',
    'Replace any raw error dumps with plain-language messages',
  ]},
  { day:23, phase:'p2', title:'Validate every form', tasks:[
    'Check required fields, phone and email formats across all forms',
    'Confirm Nigerian phone-number and bank-account formats are actually enforced where relevant',
    'Test with intentionally bad input, not just happy-path data',
  ]},
  { day:24, phase:'p2', title:'Make it feel fast', tasks:[
    'Add image caching and compression for property photo lists',
    'Paginate long lists (properties, transactions) instead of loading everything at once',
    'Audit GetX Obx usage for unnecessary rebuilds',
  ]},
  { day:25, phase:'p2', title:'Offline and edge cases', tasks:[
    "Decide what should work with no connection, and what should clearly say you're offline",
    'Test the app in airplane mode at least once, on every major screen',
    'Fix crashes found along the way, not just warnings',
  ]},
  { day:26, phase:'p2', milestone:true, title:'App feature freeze', tasks:[
    'No new app features after today — only fixes from here',
    'Confirm every screen built this phase against the live (not local) backend',
    'Write down what is explicitly out of scope for launch',
  ]},
  { day:27, phase:'p2', title:'Look like a real product', tasks:[
    'Finalize app icon and splash screen',
    'Generate every required asset size for both app stores',
    'One pass on copy — button labels, empty states, error text — for consistency',
  ]},
  { day:28, phase:'p3', title:'Walk the whole platform', tasks:[
    'Run the complete flow on staging: sign up → browse → inspect → sign contract → pay → escrow → seller payout → review',
    'Do it once as a buyer, then again as a seller',
    'Log every friction point, even small ones',
  ]},
  { day:29, phase:'p3', title:'Lock down access', tasks:[
    'Confirm every protected route actually requires auth, and role checks are correct',
    'Restrict CORS to the real app/web origins — cors() is currently wide open',
    'Confirm rate limiting is active on auth and payment endpoints specifically',
  ]},
  { day:30, phase:'p3', title:'Test under pressure', tasks:[
    'Load-test the payment and webhook endpoints (k6 or autocannon) — Paystack can send bursts of callbacks',
    "Confirm the webhook handler is idempotent — a duplicate event shouldn't double-credit anyone",
    'Fix anything that falls over',
  ]},
  { day:31, phase:'p3', title:'Protect the data', tasks:[
    'Confirm indexes exist on foreign keys and lookup columns',
    'Set up automated Postgres backups on Render',
    "Actually test a restore — a backup nobody has restored isn't a backup",
  ]},
  { day:32, phase:'p3', title:'Put the policies in writing', tasks:[
    'Draft a Privacy Policy, Terms of Service, and Refund/Cancellation Policy',
    "Both app stores and Paystack's live-mode approval require these",
    'Host them at stable URLs before submitting anywhere',
  ]},
  { day:33, phase:'p3', milestone:true, title:'Go live with payments', tasks:[
    "Finish Paystack live-mode activation using the policies drafted this week",
    "Swap test keys for live keys in Render's environment variables only — never in code",
    'Send one real, small live-mode transaction to confirm it actually works',
  ]},
  { day:34, phase:'p4', title:'Put it in front of real people', tasks:[
    'Release to TestFlight (iOS) and the Play Store internal testing track',
    'Recruit 10–20 real testers — friends, classmates, early sellers',
    'Give them one clear task: buy or list something, and say what confused them',
  ]},
  { day:35, phase:'p4', title:'Listen', tasks:[
    'Collect crash reports and feedback from Sentry/Crashlytics and testers directly',
    'Triage into P0 (breaks core flow), P1 (annoying), P2 (nice-to-fix)',
    'Resist the urge to add features from feedback — only fix, do not expand scope',
  ]},
  { day:36, phase:'p4', title:'Fix day one', tasks:[
    'Clear every P0 from beta feedback',
    'Retest the payment → escrow → payout chain after any fix that touches it',
    'Push fixes to testers, do not wait',
  ]},
  { day:37, phase:'p4', milestone:true, title:'Fix day two, then stop', tasks:[
    'Clear remaining P1s that are realistic in the time left',
    'Run a full regression pass on buyer and seller flows',
    'Beta phase closes — remaining issues become launch-week risk, not blockers',
  ]},
  { day:38, phase:'p5', title:'Rehearse the deploy', tasks:[
    "Deploy the backend to Render's production service as a dry run",
    'Confirm every rotated secret from Day 1 is set correctly in production env vars',
    'Verify SSL and any custom domain resolve correctly',
  ]},
  { day:39, phase:'p5', title:'Dress the storefront', tasks:[
    'Write store descriptions, keywords, and prepare screenshots for both stores',
    'Fill in the content-rating questionnaire and link the Privacy Policy',
    'Have someone outside the project proofread the listing copy',
  ]},
  { day:40, phase:'p5', title:'Submit for review', tasks:[
    "Submit to the App Store and Play Store — review can take 1–3+ days, so this can't slip",
    'Keep the current beta build live for testers in parallel',
    'Prepare a short response plan in case of rejection (common: privacy policy, permissions justification)',
  ]},
  { day:41, phase:'p5', title:'Watch the system', tasks:[
    'Set up uptime monitoring on /health',
    'Confirm error alerting actually reaches you — test it with a fake error',
    'Review logs from the beta period for anything recurring',
  ]},
  { day:42, phase:'p5', title:'Be ready to help someone', tasks:[
    'Set up a support channel — email or WhatsApp — and put it in the app',
    'Write a short FAQ for the most likely questions: payments, refunds, KYC',
    'Walk through the refund/dispute flow in the admin panel yourself, once',
  ]},
  { day:43, phase:'p6', title:"Tell people it's coming", tasks:[
    'Draft the launch announcement for socials/community',
    'Schedule posts rather than writing them the morning of',
    'Get the landing page live and pointed at the real store links',
  ]},
  { day:44, phase:'p6', milestone:true, title:'Go / no-go', tasks:[
    'Run the full checklist one more time — security, payments, store approval status',
    'Confirm a rollback plan exists if something breaks after launch',
    'Make the call: launch tomorrow, or hold and fix',
  ]},
  { day:45, phase:'p6', milestone:true, launch:true, title:'LAUNCH DAY', tasks:[
    'Publish both apps live; send the announcement',
    'Watch error monitoring and the support channel closely for the first 24 hours',
    'Be ready to hotfix — do not disappear the moment it goes live',
  ]},
];

/* ---------------------------------------------------------
   Storage (per-browser only — this is a static site, not
   a synced backend, so progress lives in localStorage)
--------------------------------------------------------- */
const STORAGE_KEY = 'realkudu-launch-log-v1';

function loadState(){
  try{
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  }catch(e){ return {}; }
}
function saveState(state){
  try{ window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch(e){ /* storage unavailable — state just won't persist */ }
}
let state = loadState();

/* ---------------------------------------------------------
   Date helpers
--------------------------------------------------------- */
function dateForDay(n){
  const d = new Date(START_DATE);
  d.setDate(d.getDate() + (n - 1));
  return d;
}
function fmtDate(d){
  return d.toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric', year:'numeric' });
}
function isSameDay(a,b){
  return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate();
}

/* ---------------------------------------------------------
   Render
--------------------------------------------------------- */
const logEl = document.getElementById('log');
const phaseStripEl = document.getElementById('phase-strip');
let activePhase = 'all';

function taskKey(day, idx){ return `${day}-${idx}`; }

function computeProgress(){
  let total = 0, done = 0;
  DAYS.forEach(d => {
    d.tasks.forEach((_, i) => {
      total++;
      if(state[taskKey(d.day, i)]) done++;
    });
  });
  return { total, done, pct: total ? Math.round((done/total)*100) : 0 };
}

function dayIsDone(d){
  return d.tasks.every((_, i) => state[taskKey(d.day, i)]);
}

function renderPhaseStrip(){
  const frag = document.createDocumentFragment();

  const allBtn = document.createElement('button');
  allBtn.className = 'phase-chip' + (activePhase === 'all' ? ' active' : '');
  allBtn.textContent = 'All days';
  allBtn.addEventListener('click', () => { activePhase = 'all'; render(); });
  frag.appendChild(allBtn);

  PHASES.forEach(p => {
    const count = DAYS.filter(d => d.phase === p.id).length;
    const btn = document.createElement('button');
    btn.className = 'phase-chip' + (activePhase === p.id ? ' active' : '');
    btn.innerHTML = `${p.code} · ${p.title}<span class="count">(${count})</span>`;
    btn.addEventListener('click', () => { activePhase = p.id; render(); });
    frag.appendChild(btn);
  });

  phaseStripEl.innerHTML = '';
  phaseStripEl.appendChild(frag);
}

function renderProgress(){
  const { done, total, pct } = computeProgress();
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-label').textContent = `${pct}% logged complete — ${done}/${total} tasks`;
}

function renderCountdown(){
  document.getElementById('start-date').textContent = fmtDate(START_DATE);
  document.getElementById('launch-date').textContent = fmtDate(LAUNCH_DATE);
  const now = new Date();
  const msPerDay = 1000*60*60*24;
  const diff = Math.ceil((LAUNCH_DATE.setHours(0,0,0,0) - new Date(now.getFullYear(),now.getMonth(),now.getDate())) / msPerDay);
  const el = document.getElementById('countdown');
  if(diff > 0) el.textContent = `${diff} day${diff===1?'':'s'}`;
  else if(diff === 0) el.textContent = 'Today';
  else el.textContent = `${Math.abs(diff)} day${Math.abs(diff)===1?'':'s'} past target`;
}

function renderDays(){
  const now = new Date();
  logEl.innerHTML = '';
  let lastPhase = null;

  DAYS.forEach(d => {
    if(activePhase !== 'all' && d.phase !== activePhase) return;

    if(d.phase !== lastPhase){
      const phaseInfo = PHASES.find(p => p.id === d.phase);
      const divider = document.createElement('div');
      divider.className = 'phase-divider';
      divider.innerHTML = `
        <span class="phase-divider__code">${phaseInfo.code}</span>
        <span class="phase-divider__title">${phaseInfo.title}</span>
        <span class="phase-divider__range">${phaseInfo.range}</span>
      `;
      logEl.appendChild(divider);
      lastPhase = d.phase;
    }

    const dDate = dateForDay(d.day);
    const today = isSameDay(dDate, now);
    const done = dayIsDone(d);

    const card = document.createElement('article');
    card.className = 'card' + (today ? ' is-today' : '') + (done ? ' is-done' : '') + (d.critical ? ' is-critical' : '');
    card.style.animationDelay = (Math.min(d.day,20) * 0.012) + 's';

    const phaseInfo = PHASES.find(p => p.id === d.phase);

    let stampHtml = '';
    if(d.launch){
      stampHtml = `<div class="stamp launch">LAUNCH<br>DAY</div>`;
    } else if(d.milestone){
      stampHtml = `<div class="stamp">MILESTONE</div>`;
    }

    const tasksHtml = d.tasks.map((t, i) => {
      const key = taskKey(d.day, i);
      const checked = !!state[key];
      const id = `t-${key}`;
      return `
        <li class="task">
          <label style="display:flex;align-items:flex-start;gap:9px;cursor:pointer;">
            <input type="checkbox" id="${id}" data-key="${key}" ${checked ? 'checked' : ''}>
            <span class="task__box" aria-hidden="true"></span>
            <span class="task__label">${t}</span>
          </label>
        </li>`;
    }).join('');

    card.innerHTML = `
      ${stampHtml}
      <div class="card__head">
        <div class="card__day">D${String(d.day).padStart(2,'0')}</div>
        <div class="card__meta">
          <div class="card__date">${fmtDate(dDate)} ${today ? '' : ''}</div>
          <div class="card__title">${d.title}</div>
          <div class="card__phaselabel">${phaseInfo.code} — ${phaseInfo.title}</div>
        </div>
        ${today ? '<span class="today-tag">Today</span>' : ''}
      </div>
      <ul class="tasklist">${tasksHtml}</ul>
    `;

    logEl.appendChild(card);
  });

  // wire checkboxes
  logEl.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
      const key = cb.getAttribute('data-key');
      if(cb.checked) state[key] = true; else delete state[key];
      saveState(state);
      renderProgress();
      const card = cb.closest('.card');
      const dayNum = parseInt(card.querySelector('.card__day').textContent.replace('D',''), 10);
      const dayObj = DAYS.find(x => x.day === dayNum);
      card.classList.toggle('is-done', dayIsDone(dayObj));
    });
  });
}

function render(){
  renderPhaseStrip();
  renderCountdown();
  renderProgress();
  renderDays();
}

document.getElementById('reset-btn').addEventListener('click', () => {
  if(!window.confirm('Clear every checked task? This cannot be undone.')) return;
  state = {};
  saveState(state);
  render();
});

render();

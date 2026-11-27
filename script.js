/* =========================================================
   AXON — INTERACTIVE AI ARCHITECTURE & PERCEPTION STUDIO
   Complete Client-Side JavaScript (Zero External Libraries)
   ========================================================= */

let currentPage = 'home';
let currentLabModule = 1;
let showcaseHighlightIndex = 1;

// ---------------------------------------------------------
// 1. NAVIGATION & THEME SWITCHER
// ---------------------------------------------------------
function navigateTo(pageId) {
  currentPage = pageId;

  document.querySelectorAll('.page-view').forEach(section => {
    section.classList.toggle('active', section.id === `view-${pageId}`);
  });

  document.querySelectorAll('[data-nav]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-nav') === pageId);
  });

  const drawer = document.getElementById('mobileDrawer');
  if (drawer) drawer.classList.remove('open');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMobileMenu() {
  const drawer = document.getElementById('mobileDrawer');
  if (drawer) drawer.classList.toggle('open');
}

function openLabModule(moduleNumber) {
  navigateTo('lab');
  switchLabModule(moduleNumber);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const icon = document.getElementById('themeIcon');
  const label = document.getElementById('themeLabel');
  if (icon) icon.textContent = theme === 'dark' ? '☾' : '☀';
  if (label) label.textContent = theme === 'dark' ? 'Dark' : 'Light';
  try {
    localStorage.setItem('axon_theme', theme);
  } catch (e) {}
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(current === 'light' ? 'dark' : 'light');
}

function showToast(message) {
  const toast = document.getElementById('studioToast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2400);
}

function copyTextFromId(elementId, successMsg) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const text = el.innerText.trim();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(successMsg));
  } else {
    showToast(successMsg);
  }
}

// ---------------------------------------------------------
// 2. REALISTIC TOKENIZER ENGINE (DETERMINISTIC IDs)
// ---------------------------------------------------------
function getConsistentTokenId(tokenStr) {
  let hash = 217;
  for (let i = 0; i < tokenStr.length; i++) {
    hash = (hash * 31 + tokenStr.charCodeAt(i)) % 899;
  }
  return 100 + hash;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function tokenizeRealistic(text) {
  if (!text || !text.trim()) return [];
  const rawMatches = text.match(/[A-Za-z0-9]+|[^\sA-Za-z0-9]/g) || [];
  const tokens = [];

  rawMatches.forEach(piece => {
    if (piece.length > 7 && /^[A-Za-z]+$/.test(piece)) {
      const splitPoint = Math.ceil(piece.length * 0.62);
      const part1 = piece.slice(0, splitPoint);
      const part2 = piece.slice(splitPoint);
      tokens.push({ text: part1, id: getConsistentTokenId(part1) });
      tokens.push({ text: part2, id: getConsistentTokenId('##' + part2) });
    } else {
      tokens.push({ text: piece, id: getConsistentTokenId(piece) });
    }
  });
  return tokens;
}

function renderTokenPills(tokens, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (!tokens.length) {
    container.innerHTML = '<span class="helper-caption">Type a sentence above to see individual word &amp; punctuation tokens...</span>';
    return;
  }
  container.innerHTML = tokens
    .map((tok, idx) => {
      const colorClass = `tok-c${idx % 5}`;
      return `<span class="token-chip ${colorClass}"><span>${escapeHtml(tok.text)}</span><span class="token-id">#${tok.id}</span></span>`;
    })
    .join('');
}

// ---------------------------------------------------------
// 3. HOME PAGE INTERACTIONS (HERO BAR, SHOWCASE, STACK)
// ---------------------------------------------------------
function handleHeroPromptSubmit(event) {
  event.preventDefault();
  const input = document.getElementById('heroQuickInput');
  const val = input ? input.value.trim() : '';
  const tokens = tokenizeRealistic(val);
  const countEl = document.getElementById('heroQuickCount');
  if (countEl) {
    countEl.textContent = `${tokens.length} TOKENS • ${val.length} CHARS`;
  }
  renderTokenPills(tokens, 'heroQuickTokens');
}

function cycleShowcaseHighlight(direction) {
  showcaseHighlightIndex += direction;
  if (showcaseHighlightIndex > 5) showcaseHighlightIndex = 1;
  if (showcaseHighlightIndex < 1) showcaseHighlightIndex = 5;

  document.querySelectorAll('#homeEnginesGrid .engine-card').forEach(card => {
    const idx = Number(card.getAttribute('data-engine'));
    card.classList.toggle('highlighted', idx === showcaseHighlightIndex);
  });
}

function setHomeStackTab(tabKey) {
  document.querySelectorAll('.stack-pill').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-stack') === tabKey);
  });

  const card = document.getElementById('homeStackCard');
  if (!card) return;

  const views = {
    tokenization: `
      <div class="card-top-row">
        <span class="mono-badge">01 • WORD SPLITTER PREVIEW</span>
        <span class="temp-badge">12 TOKENS</span>
      </div>
      <h3 class="card-heading-serif">Language, taken apart.</h3>
      <p class="helper-caption" style="margin-bottom:12px;">Every word and punctuation mark gets converted into a numeric ID before the AI reads it.</p>
      <div class="token-pill-wrap" style="margin-bottom:14px;">
        <span class="token-chip tok-c0"><span>AI</span><span class="token-id">#318</span></span>
        <span class="token-chip tok-c1"><span>reads</span><span class="token-id">#642</span></span>
        <span class="token-chip tok-c2"><span>num</span><span class="token-id">#409</span></span>
        <span class="token-chip tok-c3"><span>bers</span><span class="token-id">#715</span></span>
        <span class="token-chip tok-c4"><span>.</span><span class="token-id">#109</span></span>
      </div>
      <button type="button" class="btn-orange-pill small-btn" onclick="openLabModule(1)">Try Full Word Splitter →</button>
    `,
    prompting: `
      <div class="card-top-row">
        <span class="mono-badge">02 • PROMPT BUILDER PREVIEW</span>
        <span class="temp-badge">100% CLARITY</span>
      </div>
      <h3 class="card-heading-serif">Better instructions, sharper replies.</h3>
      <p class="helper-caption" style="margin-bottom:12px;">Adding a Role, Step-by-Step Thinking, and Output Rules boosts answer clarity from 25% to 100%.</p>
      <div class="progress-track"><div class="progress-fill-orange" style="width:100%;"></div></div>
      <button type="button" class="btn-orange-pill small-btn" onclick="openLabModule(2)">Open Prompt Builder →</button>
    `,
    diffusion: `
      <div class="card-top-row">
        <span class="mono-badge">03 • IMAGE UNBLURRER PREVIEW</span>
        <span class="temp-badge">STEP 50 / 50</span>
      </div>
      <h3 class="card-heading-serif">From static noise to sharp art.</h3>
      <p class="helper-caption" style="margin-bottom:12px;">Watch random colored static clean up step-by-step into crisp shapes and landscapes.</p>
      <button type="button" class="btn-orange-pill small-btn" onclick="openLabModule(3)">Launch Image Unblurrer →</button>
    `,
    perception: `
      <div class="card-top-row">
        <span class="mono-badge">04 • AI VISION &amp; MAP PREVIEW</span>
        <span class="temp-badge">LAPTOP • 97%</span>
      </div>
      <h3 class="card-heading-serif">How machines see &amp; group ideas.</h3>
      <p class="helper-caption" style="margin-bottom:12px;">Tap objects in Camera Mode to inspect bounding boxes, or compare word similarity on a 2D map.</p>
      <button type="button" class="btn-orange-pill small-btn" onclick="openLabModule(4)">Explore AI Vision &amp; Map →</button>
    `,
    edgenpu: `
      <div class="card-top-row">
        <span class="mono-badge">05 • PHONE CHIP VS. CLOUD</span>
        <span class="temp-badge">14 MS • OFFLINE</span>
      </div>
      <h3 class="card-heading-serif">On-device speed vs. cloud power.</h3>
      <p class="helper-caption" style="margin-bottom:12px;">Flip between your phone's built-in NPU chip and remote cloud servers to compare speed, battery, and privacy.</p>
      <button type="button" class="btn-orange-pill small-btn" onclick="openLabModule(5)">Compare Chip vs. Cloud →</button>
    `
  };

  card.innerHTML = views[tabKey] || views.tokenization;
}

// ---------------------------------------------------------
// 4. AXON LAB: SWITCHING & RESET
// ---------------------------------------------------------
function switchLabModule(moduleNumber) {
  currentLabModule = moduleNumber;

  document.querySelectorAll('.lab-tab').forEach(tab => {
    tab.classList.toggle('active', Number(tab.getAttribute('data-lab-tab')) === moduleNumber);
  });

  document.querySelectorAll('.lab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === `lab-panel-${moduleNumber}`);
  });

  if (moduleNumber === 3) renderDiffusionCanvas();
  if (moduleNumber === 4) renderWordMapCanvas();
}

function resetCurrentLabModule() {
  if (currentLabModule === 1) {
    clearCustomTokenInput();
    document.getElementById('wsTempSlider').value = '0.2';
    selectWordSplitterPreset(0);
  } else if (currentLabModule === 2) {
    document.getElementById('pbTaskSelect').value = 'code';
    document.getElementById('pbCheckRole').checked = false;
    document.getElementById('pbCheckSteps').checked = false;
    document.getElementById('pbCheckRules').checked = false;
    updatePromptBuilder();
  } else if (currentLabModule === 3) {
    stopDiffusionAutoPlay();
    selectDiffusionScene('sunset');
    setDiffusionStep(1);
  } else if (currentLabModule === 4) {
    switchPerceptionSubTab('camera');
    inspectVisionObject('laptop');
    resetWordMapSelection();
  } else if (currentLabModule === 5) {
    document.getElementById('edgeTaskSelect').value = 'voice';
    setEdgeMode('npu');
  }
  showToast('Tool reset to default preset.');
}

// ---------------------------------------------------------
// 5. MODULE 01: WORD SPLITTER (5 PRESETS + DIAL + CUSTOM BOX)
// ---------------------------------------------------------
const wordSplitterPresets = [
  {
    title: 'How AI Reads',
    dialName: 'Explainer Dial',
    text: 'Artificial intelligence breaks sentences into numbered tokens before predicting the next word.',
    guesses: {
      safe: [
        { word: 'piece', pct: 84 },
        { word: 'clearly', pct: 11 },
        { word: 'fast', pct: 5 }
      ],
      balanced: [
        { word: 'piece', pct: 54 },
        { word: 'smoothly', pct: 29 },
        { word: 'sequence', pct: 17 }
      ],
      wild: [
        { word: 'symphony', pct: 41 },
        { word: 'constellation', pct: 34 },
        { word: 'puzzle', pct: 25 }
      ]
    },
    replies: {
      safe: 'AI converts each word piece into a numeric ID and calculates the highest-probability next token.',
      balanced: 'Think of tokens like LEGO bricks—the AI reads their ID numbers and snaps the most logical next brick into place.',
      wild: 'Every sentence becomes a constellation of glowing numbers, and the AI surfs probability waves to invent the next spark!'
    }
  },
  {
    title: 'Robot in Manila',
    dialName: 'Storyteller Dial',
    text: 'A small delivery robot rolled past the jeepney stop in Manila carrying warm pandesal.',
    guesses: {
      safe: [
        { word: 'bags', pct: 81 },
        { word: 'early', pct: 13 },
        { word: 'safely', pct: 6 }
      ],
      balanced: [
        { word: 'rolls', pct: 51 },
        { word: 'at', pct: 31 },
        { word: 'dawn', pct: 18 }
      ],
      wild: [
        { word: 'sunbeams', pct: 44 },
        { word: 'jetpacks', pct: 31 },
        { word: 'melodies', pct: 25 }
      ]
    },
    replies: {
      safe: 'The delivery robot navigated the sidewalk at 6:00 AM and completed its bakery drop-off on schedule.',
      balanced: 'Blinking its friendly orange visor, the little robot beeped politely at commuters while delivering fresh breakfast pandesal.',
      wild: 'Powered by espresso steam and neon dreams, the tiny robot moonwalked past morning traffic like a street-dancing toaster!'
    }
  },
  {
    title: 'Blue Sky Science',
    dialName: 'Science Dial',
    text: 'Sunlight scatters through Earth’s atmosphere, making the daytime sky appear bright blue.',
    guesses: {
      safe: [
        { word: 'above', pct: 86 },
        { word: 'because', pct: 9 },
        { word: 'today', pct: 5 }
      ],
      balanced: [
        { word: 'overhead', pct: 56 },
        { word: 'through', pct: 27 },
        { word: 'clear', pct: 17 }
      ],
      wild: [
        { word: 'sapphire', pct: 43 },
        { word: 'electric', pct: 33 },
        { word: 'oceanic', pct: 24 }
      ]
    },
    replies: {
      safe: 'Short blue wavelengths scatter more strongly off air molecules than red wavelengths (Rayleigh scattering).',
      balanced: 'Air molecules bounce short blue light waves in every direction, painting the sky dome a crisp daytime blue.',
      wild: 'Millions of invisible air prisms juggle blue sunbeams across the atmosphere like an upside-down sapphire ocean!'
    }
  },
  {
    title: 'Study Cafe Tagline',
    dialName: 'Copywriter Dial',
    text: 'Write a short tagline for a quiet late-night study cafe with fast Wi-Fi and iced coffee.',
    guesses: {
      safe: [
        { word: 'drinks', pct: 80 },
        { word: 'tables', pct: 14 },
        { word: 'hours', pct: 6 }
      ],
      balanced: [
        { word: 'focus', pct: 53 },
        { word: 'nights', pct: 29 },
        { word: 'brews', pct: 18 }
      ],
      wild: [
        { word: 'midnight', pct: 45 },
        { word: 'rocketfuel', pct: 30 },
        { word: 'brainwaves', pct: 25 }
      ]
    },
    replies: {
      safe: 'Quiet seats, fast Wi-Fi, and cold coffee for late-night studying.',
      balanced: 'Deep focus on tap—fast Wi-Fi, zero noise, and iced coffee brewed for midnight deadlines.',
      wild: 'Where sleepy brains meet rocket-fuel cold brew and fiber-speed ideas until sunrise!'
    }
  },
  {
    title: 'Future Phones',
    dialName: 'Futurist Dial',
    text: 'Modern smartphones include a dedicated NPU chip so AI tools run offline without cloud lag.',
    guesses: {
      safe: [
        { word: 'delays', pct: 85 },
        { word: 'issues', pct: 10 },
        { word: 'costs', pct: 5 }
      ],
      balanced: [
        { word: 'instantly', pct: 55 },
        { word: 'privately', pct: 28 },
        { word: 'locally', pct: 17 }
      ],
      wild: [
        { word: 'telepathy', pct: 42 },
        { word: 'superpowers', pct: 34 },
        { word: 'lightning', pct: 24 }
      ]
    },
    replies: {
      safe: 'On-device NPUs process neural network math locally, reducing latency and keeping user data private.',
      balanced: 'Your pocket now holds a mini AI engine—translating speech and editing photos in milliseconds without cell signal.',
      wild: 'Your phone’s silicon brain whispers at light speed in airplane mode, turning pocket glass into a private supercomputer!'
    }
  }
];

let activeWsPresetIndex = 0;

function selectWordSplitterPreset(index) {
  activeWsPresetIndex = index;
  document.querySelectorAll('#wsPresetButtons .preset-pill').forEach(btn => {
    btn.classList.toggle('active', Number(btn.getAttribute('data-preset')) === index);
  });

  clearCustomTokenInput(false);
  updateWordSplitterView();
}

function handleCustomTokenTyping() {
  const input = document.getElementById('labCustomTokenInput');
  const clearBtn = document.getElementById('wsClearCustomBtn');
  const wrapper = document.getElementById('wsCustomWrapper');
  const hasCustom = input && input.value.trim().length > 0;

  if (clearBtn) clearBtn.style.display = hasCustom ? 'inline-block' : 'none';
  if (wrapper) wrapper.classList.toggle('active-typing', hasCustom);

  updateWordSplitterView();
}

function clearCustomTokenInput(shouldRefresh = true) {
  const input = document.getElementById('labCustomTokenInput');
  const clearBtn = document.getElementById('wsClearCustomBtn');
  const wrapper = document.getElementById('wsCustomWrapper');
  if (input) input.value = '';
  if (clearBtn) clearBtn.style.display = 'none';
  if (wrapper) wrapper.classList.remove('active-typing');
  if (shouldRefresh) updateWordSplitterView();
}

function updateWordSplitterView() {
  const preset = wordSplitterPresets[activeWsPresetIndex];
  const lockedTextEl = document.getElementById('wsLockedPresetText');
  const dialLabelEl = document.getElementById('wsDialProfileName');
  if (lockedTextEl) lockedTextEl.textContent = preset.text;
  if (dialLabelEl) dialLabelEl.textContent = preset.dialName;

  // Creativity slider + SVG dial needle rotation
  const slider = document.getElementById('wsTempSlider');
  const temp = slider ? parseFloat(slider.value) : 0.2;
  const angleDeg = -65 + (temp / 1.5) * 130;
  const rad = (angleDeg - 90) * (Math.PI / 180);
  const needle = document.getElementById('wsDialNeedle');
  if (needle) {
    needle.setAttribute('x2', (60 + 38 * Math.cos(rad)).toFixed(1));
    needle.setAttribute('y2', (60 + 38 * Math.sin(rad)).toFixed(1));
  }

  let zone = 'safe';
  let zoneLabel = 'SAFE';
  let replyTag = 'SAFE & FACTUAL';
  if (temp >= 1.0) {
    zone = 'wild';
    zoneLabel = 'WILD';
    replyTag = 'WILD & IMAGINATIVE';
  } else if (temp >= 0.5) {
    zone = 'balanced';
    zoneLabel = 'BALANCED';
    replyTag = 'BALANCED & NATURAL';
  }

  const tempBadge = document.getElementById('wsTempBadge');
  if (tempBadge) tempBadge.textContent = `${temp.toFixed(1)} • ${zoneLabel}`;

  // Determine whether custom typing box or locked preset is active
  const customInput = document.getElementById('labCustomTokenInput');
  const customVal = customInput ? customInput.value : '';
  const isCustomMode = customVal.trim().length > 0;
  const activeText = isCustomMode ? customVal : preset.text;

  const tokens = tokenizeRealistic(activeText);
  document.getElementById('wsTokenCount').textContent = tokens.length;
  document.getElementById('wsCharCount').textContent = activeText.length;
  document.getElementById('wsContextText').textContent = `${tokens.length} / 4096`;

  const pct = Math.min(100, Math.max(2, (tokens.length / 4096) * 100 * 18));
  document.getElementById('wsContextBar').style.width = `${pct.toFixed(1)}%`;

  document.getElementById('wsSourceIndicator').textContent = isCustomMode
    ? 'Showing: Custom Typing Box'
    : `Showing: Preset #${activeWsPresetIndex + 1} (${preset.title})`;

  renderTokenPills(tokens, 'wsTokenContainer');

  const offlineNotice = document.getElementById('wsOfflineNotice');
  const predictionSection = document.getElementById('wsPredictionSection');

  if (isCustomMode) {
    offlineNotice.style.display = 'flex';
    predictionSection.style.display = 'none';
  } else {
    offlineNotice.style.display = 'none';
    predictionSection.style.display = 'block';

    const guesses = preset.guesses[zone];
    document.getElementById('wsGuessBars').innerHTML = guesses
      .map(
        g => `
        <div class="guess-row">
          <span>"${escapeHtml(g.word)}"</span>
          <div class="guess-track"><div class="guess-fill" style="width:${g.pct}%;"></div></div>
          <span>${g.pct}%</span>
        </div>`
      )
      .join('');

    document.getElementById('wsReplyToneTag').textContent = replyTag;
    document.getElementById('wsSampleReplyText').textContent = preset.replies[zone];
  }
}

// ---------------------------------------------------------
// 6. MODULE 02: PROMPT BUILDER (PROMPT ARCHITECT)
// ---------------------------------------------------------
const promptBuilderData = {
  code: {
    base: 'Fix this login form bug where clicking submit refreshes the page.',
    role: 'Act as a senior frontend web developer mentoring a student.',
    steps: 'Think step by step: first identify why the browser reloads, then explain the fix.',
    rules: 'Format your reply using concise bullet points under 120 words.',
    weakReply: '<p>Your form is reloading because HTML forms submit by default. Add preventDefault() in your JavaScript submit handler so it stops refreshing.</p>',
    expertIntro: '<p><strong>Expert Diagnosis:</strong> As your frontend mentor, here is why the page reloads and how to patch it cleanly:</p>',
    reasoningSteps: '<ol><li><strong>Root Cause:</strong> By default, a form submit event triggers a full HTTP page reload.</li><li><strong>Event Interception:</strong> Passing <code>event</code> into your submit handler lets you stop that default reload.</li></ol>',
    bulletRules: '<ul><li>Attach <code>onsubmit="handleLogin(event)"</code> to your <code>&lt;form&gt;</code> tag.</li><li>Call <code>event.preventDefault()</code> on the very first line of your function.</li><li>Validate inputs before showing your success state.</li></ul>',
    defaultFallback: '<p>Add <code>event.preventDefault()</code> inside your form submit listener so the browser stays on the page while validating credentials.</p>'
  },
  design: {
    base: 'Review our mobile checkout screen to reduce cart drop-offs.',
    role: 'Act as a mobile UI/UX product designer specializing in checkout flows.',
    steps: 'Analyze the screen step by step from top header to payment button.',
    rules: 'Present exactly 3 actionable bullet improvements with clear labels.',
    weakReply: '<p>Make the checkout button bigger and remove extra fields so people buy faster on their phones.</p>',
    expertIntro: '<p><strong>UX Audit Overview:</strong> From a mobile conversion standpoint, reducing thumb friction is our top priority:</p>',
    reasoningSteps: '<ol><li><strong>Visual Hierarchy:</strong> Shoppers hesitate when shipping fees appear late.</li><li><strong>Thumb Reach:</strong> Primary actions belong in the bottom comfort zone.</li></ol>',
    bulletRules: '<ul><li><strong>Upfront Totals:</strong> Show shipping and tax estimates before the final tap.</li><li><strong>Sticky Pay CTA:</strong> Pin a high-contrast 48px payment button at the bottom.</li><li><strong>Auto-Fill Inputs:</strong> Enable numeric keypads for card and postal fields.</li></ul>',
    defaultFallback: '<p>Simplify the form fields, display total costs earlier, and make the primary pay button easy to reach with one thumb.</p>'
  },
  study: {
    base: 'Explain how photosynthesis works for my biology quiz tomorrow.',
    role: 'Act as a friendly high school science tutor.',
    steps: 'Break the process down step by step in chronological order.',
    rules: 'Summarize using 3 short bullet points and bold key terms.',
    weakReply: '<p>Photosynthesis is when plants use sunlight, water, and carbon dioxide to make sugar and oxygen inside their leaves.</p>',
    expertIntro: '<p><strong>Tutor Study Guide:</strong> Here is the exact breakdown you need to ace tomorrow’s quiz:</p>',
    reasoningSteps: '<ol><li><strong>Step 1 (Light Capture):</strong> Chlorophyll in the leaves absorbs energy from sunlight.</li><li><strong>Step 2 (Chemical Conversion):</strong> Water and CO₂ are rearranged into glucose fuel and oxygen.</li></ol>',
    bulletRules: '<ul><li><strong>Inputs:</strong> Sunlight + Water (H₂O) + Carbon Dioxide (CO₂).</li><li><strong>Location:</strong> Happens inside green <strong>chloroplasts</strong>.</li><li><strong>Outputs:</strong> <strong>Glucose</strong> (plant energy) and <strong>Oxygen</strong> released into the air.</li></ul>',
    defaultFallback: '<p>Plants absorb sunlight via chlorophyll to convert water and carbon dioxide into glucose energy and breathable oxygen.</p>'
  }
};

function updatePromptBuilder() {
  const taskKey = document.getElementById('pbTaskSelect').value;
  const hasRole = document.getElementById('pbCheckRole').checked;
  const hasSteps = document.getElementById('pbCheckSteps').checked;
  const hasRules = document.getElementById('pbCheckRules').checked;

  const data = promptBuilderData[taskKey];
  const score = 25 + (hasRole ? 25 : 0) + (hasSteps ? 25 : 0) + (hasRules ? 25 : 0);

  document.getElementById('pbScoreText').textContent = `${score}%`;
  document.getElementById('pbScoreBar').style.width = `${score}%`;
  document.getElementById('pbStrongBadge').textContent = `${score}% CLARITY`;

  const hintEl = document.getElementById('pbScoreHint');
  if (score === 100) {
    hintEl.textContent = 'Maximum clarity reached! Every instruction layer is active.';
  } else if (score > 25) {
    hintEl.textContent = 'Good progress—check remaining boxes to make the structure even sharper.';
  } else {
    hintEl.textContent = 'Base request only. Check the boxes below (+25% each) to guide the AI.';
  }

  let promptHtml = `<span>${escapeHtml(data.base)}</span>`;
  if (hasRole) promptHtml += `<span class="prompt-added-line">+ [ROLE]: ${escapeHtml(data.role)}</span>`;
  if (hasSteps) promptHtml += `<span class="prompt-added-line">+ [STEPS]: ${escapeHtml(data.steps)}</span>`;
  if (hasRules) promptHtml += `<span class="prompt-added-line">+ [RULES]: ${escapeHtml(data.rules)}</span>`;
  document.getElementById('pbAssembledPrompt').innerHTML = promptHtml;

  document.getElementById('pbWeakReply').innerHTML = data.weakReply;

  let structuredHtml = '';
  if (hasRole) structuredHtml += data.expertIntro;
  if (hasSteps) structuredHtml += data.reasoningSteps;
  if (hasRules) structuredHtml += data.bulletRules;
  if (!hasRole && !hasSteps && !hasRules) {
    structuredHtml = data.defaultFallback;
  }
  document.getElementById('pbStructuredReply').innerHTML = structuredHtml;
}

// ---------------------------------------------------------
// 7. MODULE 03: IMAGE UNBLURRER (DIFFUSION CANVAS)
// ---------------------------------------------------------
let currentDiffusionScene = 'sunset';
let diffusionAutoTimer = null;

function selectDiffusionScene(scene) {
  currentDiffusionScene = scene;
  document.querySelectorAll('#diffPresetButtons .preset-pill').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-scene') === scene);
  });
  const titles = {
    sunset: 'SCENE: SUNSET PEAKS',
    neon: 'SCENE: NEON GRID',
    shapes: 'SCENE: GEOMETRIC SHAPES'
  };
  document.getElementById('diffSceneTitle').textContent = titles[scene] || 'SCENE';
  renderDiffusionCanvas();
}

function setDiffusionStep(stepVal) {
  const slider = document.getElementById('diffStepSlider');
  if (slider) slider.value = String(stepVal);
  renderDiffusionCanvas();
}

function toggleDiffusionAutoPlay() {
  const btn = document.getElementById('diffAutoPlayBtn');
  if (diffusionAutoTimer) {
    stopDiffusionAutoPlay();
    return;
  }

  const slider = document.getElementById('diffStepSlider');
  if (Number(slider.value) >= 50) slider.value = '1';
  btn.textContent = '⏸ Pause Denoising';

  diffusionAutoTimer = setInterval(() => {
    let current = Number(slider.value);
    if (current >= 50) {
      stopDiffusionAutoPlay();
      return;
    }
    slider.value = String(current + 1);
    renderDiffusionCanvas();
  }, 85);
}

function stopDiffusionAutoPlay() {
  if (diffusionAutoTimer) {
    clearInterval(diffusionAutoTimer);
    diffusionAutoTimer = null;
  }
  const btn = document.getElementById('diffAutoPlayBtn');
  if (btn) btn.textContent = '▶ Auto-Play Denoising';
}

function drawCleanDiffusionScene(ctx, w, h, scene) {
  ctx.clearRect(0, 0, w, h);

  if (scene === 'sunset') {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#1E1B4B');
    sky.addColorStop(0.55, '#EA580C');
    sky.addColorStop(1, '#FDE047');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Glowing Sun
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.54, 46, 0, Math.PI * 2);
    ctx.fill();

    // Back Mountain
    ctx.fillStyle = '#431407';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(w * 0.28, h * 0.42);
    ctx.lineTo(w * 0.62, h);
    ctx.closePath();
    ctx.fill();

    // Front Mountain
    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.moveTo(w * 0.32, h);
    ctx.lineTo(w * 0.72, h * 0.36);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  } else if (scene === 'neon') {
    ctx.fillStyle = '#090D16';
    ctx.fillRect(0, 0, w, h);

    // Horizon Glow
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.45, 180);
    glow.addColorStop(0, '#EC4899');
    glow.addColorStop(1, 'rgba(9,13,22,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Perspective Grid
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 1.6;
    for (let i = 0; i <= 10; i++) {
      const x = (w / 10) * i;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + (x - w * 0.5) * 0.25, h * 0.48);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = h * 0.52; y <= h; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Floating Pyramid
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.16);
    ctx.lineTo(w * 0.66, h * 0.46);
    ctx.lineTo(w * 0.34, h * 0.46);
    ctx.closePath();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#F4F4F2';
    ctx.fillRect(0, 0, w, h);

    // Bold Bauhaus Shapes
    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.arc(w * 0.33, h * 0.48, 62, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0891B2';
    ctx.fillRect(w * 0.48, h * 0.24, 118, 118);

    ctx.fillStyle = '#111010';
    ctx.beginPath();
    ctx.moveTo(w * 0.54, h * 0.44);
    ctx.lineTo(w * 0.78, h * 0.84);
    ctx.lineTo(w * 0.3, h * 0.84);
    ctx.closePath();
    ctx.fill();
  }
}

function renderDiffusionCanvas() {
  const canvas = document.getElementById('diffusionCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  const slider = document.getElementById('diffStepSlider');
  const step = slider ? Number(slider.value) : 1;
  const progress = (step - 1) / 49; // 0.0 at step 1 -> 1.0 at step 50
  const noisePct = Math.round((1 - progress) * 100);

  document.getElementById('diffStepBadge').textContent = `Step ${step} / 50 • ${noisePct}% Noise`;
  document.getElementById('diffNoiseReadout').textContent = `NOISE: ${noisePct}%`;

  // Smoothly clear CSS blur from 18px at step 1 down to 0px at step 50
  const blurPx = ((1 - progress) * 18).toFixed(1);
  canvas.style.filter = `blur(${blurPx}px)`;

  drawCleanDiffusionScene(ctx, w, h, currentDiffusionScene);

  // Layer colored static blocks whose size & opacity shrink smoothly to 0
  if (step < 50) {
    const staticOpacity = Math.pow(1 - progress, 1.15);
    const blockSize = Math.max(3, Math.round(22 * (1 - progress) + 3));
    const palette = ['#EA580C', '#0891B2', '#FACC15', '#A855F7', '#111010', '#F4F4F2'];

    ctx.save();
    ctx.globalAlpha = staticOpacity;
    let seed = step * 97 + (currentDiffusionScene === 'sunset' ? 11 : currentDiffusionScene === 'neon' ? 23 : 37);

    for (let y = 0; y < h; y += blockSize) {
      for (let x = 0; x < w; x += blockSize) {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        const colorIdx = seed % palette.length;
        ctx.fillStyle = palette[colorIdx];
        ctx.fillRect(x, y, blockSize, blockSize);
      }
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------
// 8. MODULE 04: AI VISION & WORD MAP
// ---------------------------------------------------------
const visionObjects = {
  laptop: {
    name: 'Laptop Computer',
    confidence: '97%',
    coords: 'X: 92px, Y: 84px • Size: 212 × 126px',
    reason: 'The vision model detected a hinged rectangular screen bezel paired with a flat horizontal keyboard base resting on a desk surface.'
  },
  mug: {
    name: 'Ceramic Coffee Mug',
    confidence: '94%',
    coords: 'X: 30px, Y: 120px • Size: 68 × 88px',
    reason: 'Recognized by its vertical cylindrical body, curved side handle loop, and rising steam lines above the rim.'
  },
  phone: {
    name: 'Smartphone',
    confidence: '91%',
    coords: 'X: 308px, Y: 135px • Size: 58 × 84px',
    reason: 'Identified from its compact vertical rounded-rectangle silhouette and glowing glass display ratio.'
  },
  notebook: {
    name: 'Paper Notebook',
    confidence: '88%',
    coords: 'X: 348px, Y: 205px • Size: 102 × 58px',
    reason: 'Detected via parallel ruled horizontal lines inside an angled quadrilateral page outline.'
  }
};

function switchPerceptionSubTab(mode) {
  document.getElementById('mpTabCamera').classList.toggle('active', mode === 'camera');
  document.getElementById('mpTabWordMap').classList.toggle('active', mode === 'wordmap');

  document.getElementById('mpCameraPanel').style.display = mode === 'camera' ? 'grid' : 'none';
  document.getElementById('mpWordMapPanel').style.display = mode === 'wordmap' ? 'grid' : 'none';

  if (mode === 'wordmap') renderWordMapCanvas();
}

function inspectVisionObject(objKey) {
  const info = visionObjects[objKey];
  if (!info) return;

  document.querySelectorAll('.cv-target').forEach(el => {
    el.classList.toggle('active', el.getAttribute('data-obj') === objKey);
  });

  document.getElementById('cvTopBadge').textContent = `${objKey.toUpperCase()} • ${info.confidence}`;

  document.getElementById('cvInspectorCard').innerHTML = `
    <div class="card-top-row">
      <span class="mono-badge">SELECTED OBJECT INSPECTOR</span>
      <span class="temp-badge">CONFIDENCE: ${info.confidence}</span>
    </div>
    <h3 class="card-heading-serif">${info.name}</h3>
    <div class="metric-tile" style="margin-bottom:12px;">
      <span class="metric-label">BOUNDING BOX COORDINATES</span>
      <strong style="font-family:var(--font-mono); font-size:13px;">${info.coords}</strong>
    </div>
    <div class="info-callout">
      <strong>Why the AI Recognized It:</strong> ${info.reason}
    </div>
  `;
}

const wordMapNodes = [
  { word: 'King', x: 92, y: 72, group: 'Royalty', color: '#EA580C' },
  { word: 'Queen', x: 138, y: 84, group: 'Royalty', color: '#EA580C' },
  { word: 'Prince', x: 112, y: 124, group: 'Royalty', color: '#EA580C' },
  { word: 'Laptop', x: 325, y: 78, group: 'Tech', color: '#0891B2' },
  { word: 'Code', x: 368, y: 112, group: 'Tech', color: '#0891B2' },
  { word: 'Robot', x: 315, y: 138, group: 'Tech', color: '#0891B2' },
  { word: 'Mango', x: 195, y: 232, group: 'Food & Drink', color: '#16A34A' },
  { word: 'Coffee', x: 252, y: 244, group: 'Food & Drink', color: '#16A34A' }
];

let selectedWordIndices = [0, 1];

function resetWordMapSelection() {
  selectedWordIndices = [0, 1];
  renderWordMapCanvas();
}

function initWordMapClicks() {
  const canvas = document.getElementById('wordMapCanvas');
  if (!canvas) return;
  canvas.addEventListener('click', evt => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clickX = (evt.clientX - rect.left) * scaleX;
    const clickY = (evt.clientY - rect.top) * scaleY;

    let closestIdx = -1;
    let bestDist = 34;
    wordMapNodes.forEach((node, idx) => {
      const d = Math.hypot(node.x - clickX, node.y - clickY);
      if (d < bestDist) {
        bestDist = d;
        closestIdx = idx;
      }
    });

    if (closestIdx !== -1 && !selectedWordIndices.includes(closestIdx)) {
      selectedWordIndices = [selectedWordIndices[1], closestIdx];
      renderWordMapCanvas();
    }
  });
}

function renderWordMapCanvas() {
  const canvas = document.getElementById('wordMapCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#F9F9F7';
  ctx.fillRect(0, 0, w, h);

  // Subtle coordinate grid lines
  ctx.strokeStyle = '#E4E4E0';
  ctx.lineWidth = 1;
  for (let x = 40; x < w; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 40; y < h; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const nodeA = wordMapNodes[selectedWordIndices[0]];
  const nodeB = wordMapNodes[selectedWordIndices[1]];

  // Draw connecting vector line between selected pair
  ctx.save();
  ctx.strokeStyle = '#EA580C';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(nodeA.x, nodeA.y);
  ctx.lineTo(nodeB.x, nodeB.y);
  ctx.stroke();
  ctx.restore();

  // Draw all 8 word nodes
  wordMapNodes.forEach((node, idx) => {
    const isSelected = selectedWordIndices.includes(idx);

    if (isSelected) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, 15, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(234, 88, 12, 0.18)';
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(node.x, node.y, isSelected ? 8 : 6, 0, Math.PI * 2);
    ctx.fillStyle = isSelected ? '#EA580C' : node.color;
    ctx.fill();

    ctx.font = isSelected ? '700 13px Inter, sans-serif' : '500 12px Inter, sans-serif';
    ctx.fillStyle = '#111010';
    ctx.fillText(node.word, node.x + 11, node.y + 4);
  });

  // Update distance & similarity readout
  const dist = Math.hypot(nodeA.x - nodeB.x, nodeA.y - nodeB.y);
  const maxDist = 360;
  const similarity = Math.max(12, Math.min(98, Math.round((1 - dist / maxDist) * 100)));

  document.getElementById('wmPairHeading').textContent = `${nodeA.word} ↔ ${nodeB.word}`;
  document.getElementById('wmWordA').textContent = nodeA.word;
  document.getElementById('wmWordB').textContent = nodeB.word;
  document.getElementById('wmSimilarity').textContent = `${similarity}%`;
  document.getElementById('wmSimilarityBar').style.width = `${similarity}%`;

  const explanationEl = document.getElementById('wmExplanationBox');
  if (similarity >= 75) {
    explanationEl.innerHTML = `<strong>Close Neighbors (${similarity}%):</strong> "${nodeA.word}" and "${nodeB.word}" sit in the same <em>${nodeA.group}</em> neighborhood because they share closely related meanings.`;
  } else if (similarity >= 45) {
    explanationEl.innerHTML = `<strong>Moderate Distance (${similarity}%):</strong> "${nodeA.word}" (${nodeA.group}) and "${nodeB.word}" (${nodeB.group}) sit in separate clusters with partial context overlap.`;
  } else {
    explanationEl.innerHTML = `<strong>Far Apart (${similarity}%):</strong> "${nodeA.word}" (${nodeA.group}) and "${nodeB.word}" (${nodeB.group}) live on opposite sides of the map because their meanings rarely overlap.`;
  }
}

// ---------------------------------------------------------
// 9. MODULE 05: PHONE CHIP VS. CLOUD (EDGE NPU)
// ---------------------------------------------------------
let currentEdgeMode = 'npu';

const edgeTaskSpecs = {
  voice: {
    npu: {
      latency: '14 ms',
      latencyNote: 'Instant live captions',
      battery: 'Low (0.4W)',
      batteryNote: 'Ultra-efficient NPU cores',
      offline: 'Yes (100%)',
      offlineNote: 'Works underground or on flights',
      privacy: 'Maximum',
      privacyNote: 'Audio stays inside your phone',
      flow: '<strong>Microphone → Phone NPU Chip → Instant Text</strong> (0 KB sent over internet)',
      summary: 'Your phone’s built-in NPU transcribes voice notes immediately with zero internet lag and complete audio privacy.'
    },
    cloud: {
      latency: '310 ms',
      latencyNote: 'Network upload + server queue',
      battery: 'Moderate (Radio)',
      batteryNote: 'Uses 5G/Wi-Fi antenna power',
      offline: 'No (Fails)',
      offlineNote: 'Requires active internet connection',
      privacy: 'Shared',
      privacyNote: 'Audio uploaded to cloud server',
      flow: '<strong>Microphone → 5G/Wi-Fi → Cloud GPU Server → Text</strong>',
      summary: 'Cloud servers can run giant speech models for rare dialects, but require uploading your voice recording online.'
    }
  },
  camera: {
    npu: {
      latency: '18 ms',
      latencyNote: 'Smooth 60fps viewfinder overlay',
      battery: 'Low (0.6W)',
      batteryNote: 'Hardware-accelerated vision',
      offline: 'Yes (100%)',
      offlineNote: 'Ideal when traveling without roaming',
      privacy: 'Maximum',
      privacyNote: 'Camera frames never leave device',
      flow: '<strong>Camera Sensor → Phone NPU → Live AR Translation</strong>',
      summary: 'Running translation on your phone chip lets you point your camera at street signs abroad with zero roaming data.'
    },
    cloud: {
      latency: '420 ms',
      latencyNote: 'Image upload delay per frame',
      battery: 'High',
      batteryNote: 'Continuous photo uploads drain battery',
      offline: 'No (Fails)',
      offlineNote: 'Cannot translate without signal',
      privacy: 'Shared',
      privacyNote: 'Camera snapshots sent to server',
      flow: '<strong>Camera → Upload Photo → Cloud Server → Translated Text</strong>',
      summary: 'Sending camera frames to the cloud introduces noticeable lag and requires constant mobile data.'
    }
  },
  photo: {
    npu: {
      latency: '190 ms',
      latencyNote: 'Near-instant brush cleanup',
      battery: 'Low',
      batteryNote: 'Optimized on-chip diffusion',
      offline: 'Yes (100%)',
      offlineNote: 'Edit photos anywhere',
      privacy: 'Maximum',
      privacyNote: 'Personal photos stay in gallery',
      flow: '<strong>Photo Gallery → Phone NPU → Clean Image</strong>',
      summary: 'On-device AI removes photobombers in under a fifth of a second without uploading personal photos to external servers.'
    },
    cloud: {
      latency: '1,450 ms',
      latencyNote: 'High-res photo upload + GPU render',
      battery: 'Moderate',
      batteryNote: 'Offloads heavy math to cloud',
      offline: 'No (Fails)',
      offlineNote: 'Needs strong Wi-Fi or 5G',
      privacy: 'Shared',
      privacyNote: 'Full image processed in cloud',
      flow: '<strong>Gallery → Upload Full Image → Cloud GPU → Download Result</strong>',
      summary: 'Cloud GPUs can reconstruct complex backgrounds with massive models, at the cost of upload wait time and cloud sharing.'
    }
  }
};

function setEdgeMode(mode) {
  currentEdgeMode = mode;
  document.getElementById('btnModeNpu').classList.toggle('active', mode === 'npu');
  document.getElementById('btnModeCloud').classList.toggle('active', mode === 'cloud');
  updateEdgeSimulator();
}

function updateEdgeSimulator() {
  const taskKey = document.getElementById('edgeTaskSelect').value;
  const spec = edgeTaskSpecs[taskKey][currentEdgeMode];

  document.getElementById('edgeModeBadge').textContent =
    currentEdgeMode === 'npu' ? 'RUNNING ON PHONE NPU' : 'RUNNING ON CLOUD SERVER';

  document.getElementById('edgeLatencyVal').textContent = spec.latency;
  document.getElementById('edgeLatencyNote').textContent = spec.latencyNote;
  document.getElementById('edgeBatteryVal').textContent = spec.battery;
  document.getElementById('edgeBatteryNote').textContent = spec.batteryNote;
  document.getElementById('edgeOfflineVal').textContent = spec.offline;
  document.getElementById('edgeOfflineNote').textContent = spec.offlineNote;
  document.getElementById('edgePrivacyVal').textContent = spec.privacy;
  document.getElementById('edgePrivacyNote').textContent = spec.privacyNote;

  document.getElementById('edgePipelineDiagram').innerHTML = `<span class="mono-badge" style="display:block; margin-bottom:4px;">DATA PATHWAY</span>${spec.flow}`;
  document.getElementById('edgeSummaryNote').innerHTML = `<strong>Takeaway:</strong> ${spec.summary}`;
}

// ---------------------------------------------------------
// 10. FIELD GUIDE & ETHICS (SEARCH + FILTER + BOOKMARKS)
// ---------------------------------------------------------
const glossaryItems = [
  { id: 'tokens', term: 'Tokens', category: 'Language', def: 'The small word pieces, syllables, or punctuation marks an AI breaks text into so it can process language as numbers.' },
  { id: 'temperature', term: 'Temperature (Creativity)', category: 'Language', def: 'A control dial (0.0 to 1.5) that adjusts whether an AI picks the safest predictable word or takes creative risks.' },
  { id: 'embeddings', term: 'Embeddings (Word Map)', category: 'Language', def: 'Lists of numbers that place words on a multi-dimensional map so ideas with similar meanings sit close together.' },
  { id: 'diffusion', term: 'Diffusion & Denoising', category: 'Vision', def: 'How AI image generators start with pure random static noise and clean it up step by step into a clear picture.' },
  { id: 'cfg', term: 'CFG Scale (Prompt Guidance)', category: 'Vision', def: 'Controls how strictly an image generator follows your written prompt versus inventing its own visual details.' },
  { id: 'quantization', term: 'Quantization (Model Shrinking)', category: 'Hardware', def: 'Compressing an AI model’s numbers so it fits inside a smartphone’s memory and runs fast on a battery-powered NPU.' },
  { id: 'npu', term: 'NPU (Neural Processing Unit)', category: 'Hardware', def: 'A specialized AI chip built into modern phones and laptops to run smart features locally without internet lag.' },
  { id: 'latency', term: 'Latency', category: 'Hardware', def: 'The waiting time (measured in milliseconds) between sending your prompt and seeing the AI’s response.' },
  { id: 'hallucinations', term: 'Hallucinations', category: 'Ethics', def: 'When an AI confidently generates false facts or fake citations because it is predicting plausible-sounding words.' },
  { id: 'c2pa', term: 'C2PA Watermarking', category: 'Ethics', def: 'A tamper-evident digital nutrition label attached to photos and videos showing whether AI created or edited them.' }
];

let activeGlossaryCategory = 'All';

function getSavedBookmarks() {
  try {
    return JSON.parse(localStorage.getItem('axon_bookmarks') || '[]');
  } catch (e) {
    return [];
  }
}

function toggleBookmark(termId) {
  let saved = getSavedBookmarks();
  if (saved.includes(termId)) {
    saved = saved.filter(id => id !== termId);
    showToast('Removed from saved terms.');
  } else {
    saved.push(termId);
    showToast('Saved to Field Guide bookmarks ★');
  }
  try {
    localStorage.setItem('axon_bookmarks', JSON.stringify(saved));
  } catch (e) {}
  renderGlossary();
}

function setGlossaryCategory(category) {
  activeGlossaryCategory = category;
  document.querySelectorAll('#guideCategoryPills .filter-pill').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-cat') === category);
  });
  renderGlossary();
}

function renderGlossary() {
  const grid = document.getElementById('glossaryGrid');
  if (!grid) return;

  const query = (document.getElementById('guideSearchInput')?.value || '').trim().toLowerCase();
  const saved = getSavedBookmarks();

  const filtered = glossaryItems.filter(item => {
    const matchesCat =
      activeGlossaryCategory === 'All' ||
      (activeGlossaryCategory === 'Saved' && saved.includes(item.id)) ||
      item.category === activeGlossaryCategory;

    const matchesQuery =
      !query ||
      item.term.toLowerCase().includes(query) ||
      item.def.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    return matchesCat && matchesQuery;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div class="ref-card"><p>No matching terms found. Try clearing your search or switching category pills.</p></div>`;
    return;
  }

  grid.innerHTML = filtered
    .map(item => {
      const isSaved = saved.includes(item.id);
      return `
        <article class="glossary-card">
          <div class="card-top-row">
            <span class="mono-badge">${item.category}</span>
            <button type="button" class="bookmark-btn ${isSaved ? 'saved' : ''}" onclick="toggleBookmark('${item.id}')">
              ${isSaved ? 'Saved ★' : 'Save ☆'}
            </button>
          </div>
          <h3>${item.term}</h3>
          <p>${item.def}</p>
        </article>
      `;
    })
    .join('');
}

// ---------------------------------------------------------
// 11. INITIALIZATION ON LOAD
// ---------------------------------------------------------
window.addEventListener('DOMContentLoaded', () => {
  try {
    const savedTheme = localStorage.getItem('axon_theme') || 'light';
    applyTheme(savedTheme);
  } catch (e) {
    applyTheme('light');
  }

  // Initialize Home Hero Quick-Test & Preview Stack
  handleHeroPromptSubmit({ preventDefault: () => {} });
  setHomeStackTab('tokenization');

  // Initialize all 5 AXON Lab Simulators
  selectWordSplitterPreset(0);
  updatePromptBuilder();
  renderDiffusionCanvas();
  inspectVisionObject('laptop');
  initWordMapClicks();
  renderWordMapCanvas();
  updateEdgeSimulator();

  // Initialize Field Guide Glossary
  renderGlossary();
});
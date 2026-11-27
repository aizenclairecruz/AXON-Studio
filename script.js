/* ------------------------------------------------------------------------
1. GLOBAL STATE
       ------------------------------------------------------------------------ */
    const appState = {
      currentPage: 'home',
      isDark: false,
      activeHomeStackTab: 0,
      activeLabModule: 0,
      showcaseFocusIndex: 0,
      tokenizerMode: 'preset',
      activeTokenizerPreset: 0,
      diffusionPresetIndex: 0,
      autoDenoiseTimer: null,
      perceptionMode: 'vision',
      selectedVisionObj: 0,
      selectedVectorWords: ['Laptop', 'Code'],
      edgeExecutionMode: 'edge',
      glossaryCategory: 'All',
      bookmarkedTerms: new Set(['Tokens', 'NPU (Phone AI Chip)'])
    };

    /* ------------------------------------------------------------------------
2. NAVIGATION, THEME SWITCHER, MOBILE DRAWER & CLIPBOARD/TOAST HELPERS
       ------------------------------------------------------------------------ */
    function navigateTo(pageId) {
      appState.currentPage = pageId;

      document.querySelectorAll('.page-view').forEach(section => {
        section.classList.remove('active');
      });
      const targetView = document.getElementById(`view-${pageId}`);
      if (targetView) {
        targetView.classList.add('active');
      }

      document.querySelectorAll('.nav-link').forEach(btn => {
        if (btn.dataset.nav === pageId) {
          btn.className = 'nav-link px-3.5 py-1.5 rounded-full text-xs font-medium transition-all bg-white/15 text-white';
        } else {
          btn.className = 'nav-link px-3.5 py-1.5 rounded-full text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/10 transition-all';
        }
      });

      document.querySelectorAll('.nav-link-mobile').forEach(btn => {
        if (btn.dataset.nav === pageId) {
          btn.className = 'nav-link-mobile text-left px-4 py-3 rounded-2xl text-sm font-medium bg-white/15 text-white flex items-center justify-between';
        } else {
          btn.className = 'nav-link-mobile text-left px-4 py-3 rounded-2xl text-sm font-medium text-zinc-300 hover:bg-white/10 flex items-center justify-between';
        }
      });

      window.scrollTo({ top: 0, behavior: 'smooth' });
      document.documentElement.scrollTo({ top: 0, behavior: 'smooth' });

      if (pageId === 'lab') {
        setTimeout(() => {
          renderDiffusionCanvas();
          renderVectorCanvas();
        }, 50);
      }
    }

    function applyTheme(isDark) {
      appState.isDark = isDark;
      const htmlEl = document.documentElement;
      const labelEl = document.getElementById('themeLabel');
      const iconEl = document.getElementById('themeIcon');

      if (isDark) {
        htmlEl.classList.add('dark');
        if (labelEl) labelEl.textContent = 'Light Mode';
        if (iconEl) {
          iconEl.innerHTML = '<svg class="w-3.5 h-3.5 text-amber-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path stroke-linecap="round" d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>';
        }
      } else {
        htmlEl.classList.remove('dark');
        if (labelEl) labelEl.textContent = 'Dark Mode';
        if (iconEl) {
          iconEl.innerHTML = '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
        }
      }

      try {
        localStorage.setItem('axon_theme', isDark ? 'dark' : 'light');
      } catch (e) {}

      if (appState.currentPage === 'lab') {
        renderDiffusionCanvas();
        renderVectorCanvas();
      }
    }

    function toggleTheme() {
      applyTheme(!appState.isDark);
      showToast(appState.isDark ? 'Dark mode enabled' : 'Light mode enabled');
    }

    function toggleMobileMenu(forceState) {
      const drawer = document.getElementById('mobileDrawer');
      if (!drawer) return;
      if (typeof forceState === 'boolean') {
        drawer.classList.toggle('hidden', !forceState);
      } else {
        drawer.classList.toggle('hidden');
      }
    }

    let toastTimeout = null;
    function showToast(message) {
      const banner = document.getElementById('toastBanner');
      const msgEl = document.getElementById('toastMessage');
      if (!banner || !msgEl) return;

      msgEl.textContent = message;
      banner.classList.remove('translate-y-20', 'opacity-0');
      banner.classList.add('translate-y-0', 'opacity-100');

      clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => {
        banner.classList.add('translate-y-20', 'opacity-0');
        banner.classList.remove('translate-y-0', 'opacity-100');
      }, 2400);
    }

    function copyTextToClipboard(text, successMsg) {
      try {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'absolute';
        temp.style.left = '-9999px';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        showToast(successMsg || 'Copied to clipboard');
      } catch (err) {
        showToast('Unable to copy text');
      }
    }

    /* ------------------------------------------------------------------------
3. HOME PAGE INTERACTIVE PREVIEW STACK & SHOWCASE HELPERS
       ------------------------------------------------------------------------ */
    const homeStackPreviews = [
      {
        tag: '01 // TOKENIZATION',
        badge: 'WORD SPLITTER',
        title: 'Language, taken apart.',
        subtitle: 'Every word has a weight. Every token, a possibility.',
        body: `
          <div class="theme-card-subtle rounded-2xl p-3.5 text-xs font-mono mb-3">
            "AI reads words as numbered pieces!"
          </div>
          <div class="flex flex-wrap gap-1.5 mb-3">
            <span class="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-700 dark:text-sky-300 font-mono text-[11px]">AI <span class="opacity-60">#214</span></span>
            <span class="px-2.5 py-1 rounded-lg bg-violet-500/15 text-violet-700 dark:text-violet-300 font-mono text-[11px]">reads <span class="opacity-60">#518</span></span>
            <span class="px-2.5 py-1 rounded-lg bg-orange-500/15 text-orange-700 dark:text-orange-300 font-mono text-[11px]">words <span class="opacity-60">#742</span></span>
            <span class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono text-[11px]">pieces <span class="opacity-60">#309</span></span>
            <span class="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 font-mono text-[11px]">! <span class="opacity-60">#101</span></span>
          </div>
          <div class="flex items-center justify-between font-mono text-[10px] theme-text-secondary pt-2 border-t theme-border">
            <span>CREATIVITY DIAL: 0.7 BALANCED</span>
            <button onclick="openLabModule(0)" class="text-[#EA580C] font-semibold hover:underline">Open Word Splitter →</button>
          </div>
        `
      },
      {
        tag: '02 // PROMPTING',
        badge: '100% CLARITY',
        title: 'Structure shapes intelligence.',
        subtitle: 'Clear roles and rules turn vague guesses into sharp answers.',
        body: `
          <div class="space-y-2 mb-3 font-mono text-[11px]">
            <div class="p-2.5 rounded-xl bg-violet-500/10 border border-violet-500/25">+ Role Framing: Senior UI/UX Auditor</div>
            <div class="p-2.5 rounded-xl bg-orange-500/10 border border-orange-500/25">+ Step-by-Step Thinking: Check contrast & spacing</div>
            <div class="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25">+ Output Rules: Return 3 concise bullet fixes</div>
          </div>
          <div class="flex items-center justify-between font-mono text-[10px] theme-text-secondary pt-2 border-t theme-border">
            <span>CLARITY SCORE: 100%</span>
            <button onclick="openLabModule(1)" class="text-[#EA580C] font-semibold hover:underline">Open Prompt Builder →</button>
          </div>
        `
      },
      {
        tag: '03 // DIFFUSION',
        badge: 'STEP 50 / 50',
        title: 'From static to sharp picture.',
        subtitle: 'Image models clean random noise across dozens of steps.',
        body: `
          <div class="grid grid-cols-3 gap-2.5 mb-3 text-center font-mono text-[10px]">
            <div class="p-3 rounded-xl bg-zinc-800 text-zinc-300">
              <div class="h-10 rounded-lg mb-1.5" style="background: repeating-conic-gradient(#52525B 0% 25%, #EA580C 0% 50%) 50% / 8px 8px;"></div>
              Step 1: 100% Static
            </div>
            <div class="p-3 rounded-xl bg-orange-950/70 text-orange-200">
              <div class="h-10 rounded-lg mb-1.5 bg-gradient-to-tr from-orange-600 via-amber-400 to-indigo-700 blur-[2px]"></div>
              Step 25: Clearing
            </div>
            <div class="p-3 rounded-xl bg-orange-500/15 text-[#EA580C] border border-[#EA580C]/30">
              <div class="h-10 rounded-lg mb-1.5 bg-gradient-to-tr from-orange-600 via-amber-300 to-indigo-800"></div>
              Step 50: Sharp
            </div>
          </div>
          <div class="flex items-center justify-between font-mono text-[10px] theme-text-secondary pt-2 border-t theme-border">
            <span>NOISE REMOVED: 100%</span>
            <button onclick="openLabModule(2)" class="text-[#EA580C] font-semibold hover:underline">Open Image Unblurrer →</button>
          </div>
        `
      },
      {
        tag: '04 // PERCEPTION',
        badge: '97% CONFIDENCE',
        title: 'How machines see & map meaning.',
        subtitle: 'Bounding boxes spot objects; 2D grids group related ideas.',
        body: `
          <div class="grid grid-cols-2 gap-2.5 mb-3 text-xs">
            <div class="theme-card-subtle rounded-xl p-3">
              <span class="font-mono text-[10px] text-[#0891B2] block">CAMERA MODE</span>
              <strong class="block mt-0.5">Laptop • 97%</strong>
              <span class="text-[11px] theme-text-secondary">Coords: (165, 138)</span>
            </div>
            <div class="theme-card-subtle rounded-xl p-3">
              <span class="font-mono text-[10px] text-[#EA580C] block">WORD MAP MODE</span>
              <strong class="block mt-0.5">Laptop ↔ Code</strong>
              <span class="text-[11px] theme-text-secondary">89% meaning match</span>
            </div>
          </div>
          <div class="flex items-center justify-between font-mono text-[10px] theme-text-secondary pt-2 border-t theme-border">
            <span>2 INTERACTIVE MODES</span>
            <button onclick="openLabModule(3)" class="text-[#EA580C] font-semibold hover:underline">Open AI Vision & Map →</button>
          </div>
        `
      },
      {
        tag: '05 // EDGE NPU',
        badge: '12 MS ON-DEVICE',
        title: 'Phone AI chip vs. Cloud servers.',
        subtitle: 'Compare speed, battery drain, offline access, and privacy.',
        body: `
          <div class="grid grid-cols-2 gap-2.5 mb-3 text-xs">
            <div class="p-3 rounded-xl bg-[#C8E134]/20 border border-[#C8E134]/50">
              <span class="font-mono text-[10px] font-bold block">PHONE AI CHIP</span>
              <span class="block mt-1 font-semibold">12 ms • 100% Private</span>
              <span class="text-[11px] theme-text-secondary">Works offline</span>
            </div>
            <div class="theme-card-subtle rounded-xl p-3">
              <span class="font-mono text-[10px] theme-text-secondary block">CLOUD SERVERS</span>
              <span class="block mt-1 font-semibold">420 ms • Needs Wi-Fi</span>
              <span class="text-[11px] theme-text-secondary">Sent to data center</span>
            </div>
          </div>
          <div class="flex items-center justify-between font-mono text-[10px] theme-text-secondary pt-2 border-t theme-border">
            <span>AIRPLANE MODE TESTABLE</span>
            <button onclick="openLabModule(4)" class="text-[#EA580C] font-semibold hover:underline">Open Chip vs. Cloud →</button>
          </div>
        `
      }
    ];

    function setHomeStackTab(index) {
      appState.activeHomeStackTab = index;
      const cardEl = document.getElementById('homeStackActiveCard');
      const data = homeStackPreviews[index] || homeStackPreviews[0];

      document.querySelectorAll('.stack-pill').forEach(btn => {
        const isCurrent = Number(btn.dataset.stackTab) === index;
        btn.className = isCurrent
          ? 'stack-pill px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all bg-[#EA580C] text-white shadow-sm'
          : 'stack-pill px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all theme-text-secondary hover:text-orange-500';
      });

      if (cardEl) {
        cardEl.innerHTML = `
          <div class="flex items-center justify-between mb-3">
            <span class="font-mono text-[10px] uppercase tracking-wider theme-text-secondary">${data.tag}</span>
            <span class="bg-[#C8E134] text-[#111010] font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full">${data.badge}</span>
          </div>
          <h3 class="display-serif text-3xl sm:text-4xl mb-1">${data.title}</h3>
          <p class="text-xs theme-text-secondary mb-4">${data.subtitle}</p>
          ${data.body}
        `;
      }
    }

    function openLabModule(moduleIndex) {
      navigateTo('lab');
      switchLabModule(moduleIndex);
    }

    function handleHeroPromptSubmit(event) {
      event.preventDefault();
      const heroInput = document.getElementById('heroPromptInput');
      const customBox = document.getElementById('labCustomTokenInput');
      const rawText = heroInput ? heroInput.value.trim() : '';

      navigateTo('lab');
      switchLabModule(0);

      if (rawText && customBox) {
        customBox.value = rawText;
        activateCustomTokenizer();
        showToast('Sentence loaded into Word Splitter');
      } else {
        selectTokenizerPreset(0);
        showToast('Opened AXON Lab');
      }
    }

    function cycleShowcaseHighlight(dir) {
      const cards = document.querySelectorAll('.showcase-engine-card');
      if (!cards.length) return;
      appState.showcaseFocusIndex = (appState.showcaseFocusIndex + dir + cards.length) % cards.length;
      cards.forEach((card, idx) => {
        if (idx === appState.showcaseFocusIndex) {
          card.classList.add('ring-2', 'ring-[#EA580C]', 'bg-[#22211F]');
          card.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        } else {
          card.classList.remove('ring-2', 'ring-[#EA580C]', 'bg-[#22211F]');
        }
      });
    }

    /* ------------------------------------------------------------------------
4. AXON LAB TAB SWITCHER
       ------------------------------------------------------------------------ */
    function switchLabModule(index) {
      appState.activeLabModule = index;

      document.querySelectorAll('.lab-panel').forEach((panel, idx) => {
        panel.classList.toggle('hidden', idx !== index);
      });

      document.querySelectorAll('.lab-tab-btn').forEach(btn => {
        const isCurrent = Number(btn.dataset.labTab) === index;
        btn.className = isCurrent
          ? 'lab-tab-btn px-4 py-2.5 rounded-xl sm:rounded-full text-xs font-medium whitespace-nowrap transition-all bg-[#EA580C] text-white shadow-sm min-h-[40px]'
          : 'lab-tab-btn px-4 py-2.5 rounded-xl sm:rounded-full text-xs font-medium whitespace-nowrap transition-all theme-text-secondary hover:text-orange-500 min-h-[40px]';
      });

      if (index === 2) {
        setTimeout(renderDiffusionCanvas, 30);
      } else if (index === 3) {
        setTimeout(renderVectorCanvas, 30);
      }
    }

    /* ------------------------------------------------------------------------
5. MODULE 01: WORD SPLITTER (TOKEN & CREATIVITY)
       ------------------------------------------------------------------------ */
    const wordSplitterPresets = [
      {
        label: 'Preset 1',
        dialLabel: 'Preset 1: Explainer Dial',
        text: 'AI reads words as numbered pieces called tokens!',
        notes: {
          safe: 'Safe Dial (0.0–0.4): Sticks strictly to the clearest, textbook definition.',
          balanced: 'Balanced Dial (0.5–1.0): Uses a clear everyday analogy while keeping the explanation accurate.',
          wild: 'Wild Dial (1.1–1.5): Turns the explanation into a vivid, playful metaphor.'
        },
        guesses: {
          safe: [{ word: 'Each', pct: 68 }, { word: 'This', pct: 22 }, { word: 'A', pct: 10 }],
          balanced: [{ word: 'Each', pct: 46 }, { word: 'Think', pct: 34 }, { word: 'Computers', pct: 20 }],
          wild: [{ word: 'Imagine', pct: 38 }, { word: 'Suddenly', pct: 33 }, { word: 'Puzzle', pct: 29 }]
        },
        replies: {
          safe: {
            tone: 'Safe & Factual',
            text: 'Each token represents a common word, sub-word, or punctuation mark mapped to a unique ID number so the model can process language mathematically.'
          },
          balanced: {
            tone: 'Balanced & Clear',
            text: 'Think of tokens like LEGO bricks of language—AI snaps numbered word pieces together to figure out what your sentence means.'
          },
          wild: {
            tone: 'Wild & Imaginative',
            text: 'Picture a symphony of glowing number-tiles dancing across silicon circuits, turning every exclamation mark into pure digital electricity!'
          }
        }
      },
      {
        label: 'Preset 2',
        dialLabel: 'Preset 2: Storyteller Dial',
        text: 'A curious robot explored Intramuros at sunrise.',
        notes: {
          safe: 'Safe Dial (0.0–0.4): Continues the scene with realistic, straightforward actions.',
          balanced: 'Balanced Dial (0.5–1.0): Adds warm atmospheric details to the morning walk.',
          wild: 'Wild Dial (1.1–1.5): Introduces poetic, unexpected sci-fi storytelling twists.'
        },
        guesses: {
          safe: [{ word: 'It', pct: 64 }, { word: 'The', pct: 25 }, { word: 'Sensors', pct: 11 }],
          balanced: [{ word: 'Golden', pct: 45 }, { word: 'Its', pct: 35 }, { word: 'Cobblestones', pct: 20 }],
          wild: [{ word: 'Whispers', pct: 36 }, { word: 'Time', pct: 34 }, { word: 'Lanterns', pct: 30 }]
        },
        replies: {
          safe: {
            tone: 'Safe & Literal',
            text: 'It rolled quietly along the stone walls of Manila, scanning historic gates and recording morning temperature data.'
          },
          balanced: {
            tone: 'Balanced Story',
            text: 'Golden sunlight bounced off its brass lens as it paused beside Fort Santiago, listening to the city wake up.'
          },
          wild: {
            tone: 'Wild Sci-Fi',
            text: 'Every cobblestone hummed ancient memories into its copper antennas, turning dawn over Manila Bay into a living hologram!'
          }
        }
      },
      {
        label: 'Preset 3',
        dialLabel: 'Preset 3: Science Dial',
        text: "Sunlight scatters blue wavelengths across Earth's atmosphere.",
        notes: {
          safe: 'Safe Dial (0.0–0.4): Delivers concise, accurate physics terminology.',
          balanced: 'Balanced Dial (0.5–1.0): Explains Rayleigh scattering in friendly classroom language.',
          wild: 'Wild Dial (1.1–1.5): Paints the sky like a cosmic prism experiment.'
        },
        guesses: {
          safe: [{ word: 'This', pct: 71 }, { word: 'Short', pct: 19 }, { word: 'Gas', pct: 10 }],
          balanced: [{ word: 'Because', pct: 48 }, { word: 'That', pct: 32 }, { word: 'Tiny', pct: 20 }],
          wild: [{ word: 'Millions', pct: 37 }, { word: 'Like', pct: 33 }, { word: 'Ocean', pct: 30 }]
        },
        replies: {
          safe: {
            tone: 'Safe & Scientific',
            text: 'This process, called Rayleigh scattering, occurs because shorter blue light waves collide more frequently with nitrogen and oxygen molecules.'
          },
          balanced: {
            tone: 'Balanced Classroom',
            text: 'Because blue light travels in shorter, choppier waves, air molecules bounce it in every direction—painting the daytime sky blue.'
          },
          wild: {
            tone: 'Wild & Poetic',
            text: 'Earth wraps itself in an invisible sapphire prism, shattering white starlight into a ceiling of electric cobalt above our heads!'
          }
        }
      },
      {
        label: 'Preset 4',
        dialLabel: 'Preset 4: Copywriter Dial',
        text: 'Warm coffee, quiet tables, and late-night code.',
        notes: {
          safe: 'Safe Dial (0.0–0.4): Writes a clean, dependable cafe description.',
          balanced: 'Balanced Dial (0.5–1.0): Crafts a catchy, inviting tagline for students.',
          wild: 'Wild Dial (1.1–1.5): Generates bold, punchy, unconventional ad copy.'
        },
        guesses: {
          safe: [{ word: 'Open', pct: 66 }, { word: 'A', pct: 22 }, { word: 'Free', pct: 12 }],
          balanced: [{ word: 'Your', pct: 47 }, { word: 'Built', pct: 33 }, { word: 'Where', pct: 20 }],
          wild: [{ word: 'Fuel', pct: 39 }, { word: 'Zero', pct: 32 }, { word: 'Midnight', pct: 29 }]
        },
        replies: {
          safe: {
            tone: 'Safe Tagline',
            text: 'Open until midnight with fast Wi-Fi, power outlets at every seat, and freshly brewed espresso for students.'
          },
          balanced: {
            tone: 'Balanced Tagline',
            text: 'Your favorite late-night study spot—where fresh espresso meets bug-free code and zero distractions.'
          },
          wild: {
            tone: 'Wild Ad Copy',
            text: 'Liquid rocket fuel for nocturnal builders—compile dreams at 2 AM while rain taps against the windowpane!'
          }
        }
      },
      {
        label: 'Preset 5',
        dialLabel: 'Preset 5: Futurist Dial',
        text: 'Modern smartphones run neural networks offline in milliseconds.',
        notes: {
          safe: 'Safe Dial (0.0–0.4): Focuses on hardware efficiency and privacy facts.',
          balanced: 'Balanced Dial (0.5–1.0): Highlights everyday mobile AI benefits clearly.',
          wild: 'Wild Dial (1.1–1.5): Envisions pocket supercomputers reshaping daily life.'
        },
        guesses: {
          safe: [{ word: 'Dedicated', pct: 69 }, { word: 'Local', pct: 21 }, { word: 'This', pct: 10 }],
          balanced: [{ word: 'Built-in', pct: 49 }, { word: 'That', pct: 31 }, { word: 'Your', pct: 20 }],
          wild: [{ word: 'Pocket', pct: 37 }, { word: 'Silent', pct: 34 }, { word: 'Imagine', pct: 29 }]
        },
        replies: {
          safe: {
            tone: 'Safe & Technical',
            text: 'Dedicated Neural Processing Units (NPUs) execute quantized matrix operations locally, keeping user data private and conserving battery.'
          },
          balanced: {
            tone: 'Balanced Insight',
            text: 'Built-in AI chips let your phone translate signs, clean up photos, and transcribe voice notes instantly—even in airplane mode.'
          },
          wild: {
            tone: 'Wild Futurist',
            text: 'You carry a silent, pocket-sized brain that thinks at the speed of light without ever whispering your secrets to the cloud!'
          }
        }
      }
    ];

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function tokenizeRealistic(text) {
      if (!text) return [];
      const matches = text.match(/[A-Za-z0-9']+|[.,!?;:"()\-—]/g);
      return matches || [];
    }

    function getConsistentTokenId(token) {
      let hash = 0;
      for (let i = 0; i < token.length; i++) {
        hash = (hash * 31 + token.charCodeAt(i)) % 899;
      }
      return 100 + Math.abs(hash);
    }

    function selectTokenizerPreset(index) {
      appState.tokenizerMode = 'preset';
      appState.activeTokenizerPreset = index;

      const preset = wordSplitterPresets[index] || wordSplitterPresets[0];
      const lockedBox = document.getElementById('labLockedPresetBox');
      const lockedText = document.getElementById('labLockedPresetText');
      const customContainer = document.getElementById('labCustomTokenContainer');

      if (lockedText) lockedText.textContent = preset.text;
      if (lockedBox) {
        lockedBox.classList.add('border-[#EA580C]', 'ring-1', 'ring-[#EA580C]/40');
        lockedBox.classList.remove('opacity-65');
      }
      if (customContainer) {
        customContainer.classList.remove('border-[#0891B2]', 'ring-1', 'ring-[#0891B2]/40');
      }

      document.querySelectorAll('.tok-preset-btn').forEach(btn => {
        const isCurrent = Number(btn.dataset.tokPreset) === index;
        btn.className = isCurrent
          ? 'tok-preset-btn bg-[#EA580C] text-white px-3 py-1.5 rounded-full text-xs font-medium transition-colors'
          : 'tok-preset-btn theme-card-subtle hover:border-[#EA580C] px-3 py-1.5 rounded-full text-xs transition-colors';
      });

      updateTokenizerLab();
    }

    function activateCustomTokenizer() {
      const inputEl = document.getElementById('labCustomTokenInput');
      const clearBtn = document.getElementById('clearCustomTokenBtn');
      const lockedBox = document.getElementById('labLockedPresetBox');
      const customContainer = document.getElementById('labCustomTokenContainer');

      if (!inputEl) return;
      const val = inputEl.value;

      if (clearBtn) {
        clearBtn.classList.toggle('hidden', val.length === 0);
      }

      if (val.trim().length > 0) {
        appState.tokenizerMode = 'custom';
        if (lockedBox) {
          lockedBox.classList.remove('border-[#EA580C]', 'ring-1', 'ring-[#EA580C]/40');
          lockedBox.classList.add('opacity-65');
        }
        if (customContainer) {
          customContainer.classList.add('border-[#0891B2]', 'ring-1', 'ring-[#0891B2]/40');
        }
        document.querySelectorAll('.tok-preset-btn').forEach(btn => {
          btn.className = 'tok-preset-btn theme-card-subtle hover:border-[#EA580C] px-3 py-1.5 rounded-full text-xs transition-colors';
        });
      } else {
        selectTokenizerPreset(appState.activeTokenizerPreset);
        return;
      }

      updateTokenizerLab();
    }

    function clearCustomTokenizer() {
      const inputEl = document.getElementById('labCustomTokenInput');
      const clearBtn = document.getElementById('clearCustomTokenBtn');
      if (inputEl) inputEl.value = '';
      if (clearBtn) clearBtn.classList.add('hidden');
      selectTokenizerPreset(appState.activeTokenizerPreset);
    }

    function resetTokenizer() {
      const slider = document.getElementById('labTempSlider');
      if (slider) slider.value = '0.7';
      clearCustomTokenizer();
      selectTokenizerPreset(0);
      showToast('Word Splitter reset');
    }

    function copyActiveTokenizerText() {
      const preset = wordSplitterPresets[appState.activeTokenizerPreset] || wordSplitterPresets[0];
      const customInput = document.getElementById('labCustomTokenInput');
      const text = appState.tokenizerMode === 'custom' && customInput
        ? customInput.value
        : preset.text;
      copyTextToClipboard(text, 'Sentence copied');
    }

    function updateTokenizerLab() {
      const preset = wordSplitterPresets[appState.activeTokenizerPreset] || wordSplitterPresets[0];
      const customInput = document.getElementById('labCustomTokenInput');
      const isCustom = appState.tokenizerMode === 'custom' && customInput && customInput.value.trim().length > 0;
      const activeText = isCustom ? customInput.value : preset.text;

      const slider = document.getElementById('labTempSlider');
      const temp = slider ? parseFloat(slider.value) : 0.7;

      let tier = 'balanced';
      let tierLabel = 'BALANCED';
      if (temp <= 0.4) {
        tier = 'safe';
        tierLabel = 'SAFE';
      } else if (temp >= 1.1) {
        tier = 'wild';
        tierLabel = 'WILD';
      }

      const angle = -65 + (temp / 1.5) * 130;
      const needle = document.getElementById('creativityDialNeedle');
      if (needle) needle.setAttribute('transform', `rotate(${angle.toFixed(1)} 60 58)`);

      const tempValEl = document.getElementById('labTempValue');
      const modeBadgeEl = document.getElementById('labTempModeBadge');
      const dialPresetLabel = document.getElementById('labDialPresetLabel');
      const dialBehaviorNote = document.getElementById('labDialBehaviorNote');

      if (tempValEl) tempValEl.textContent = temp.toFixed(1);
      if (modeBadgeEl) modeBadgeEl.textContent = tierLabel;
      if (dialPresetLabel) dialPresetLabel.textContent = preset.dialLabel;
      if (dialBehaviorNote) dialBehaviorNote.textContent = preset.notes[tier];

      const tokens = tokenizeRealistic(activeText);
      const pieceCount = tokens.length;
      const charCount = activeText.length;
      const pct = Math.min(100, (pieceCount / 4096) * 100);

      const tokenCountEl = document.getElementById('labTokenCount');
      const charCountEl = document.getElementById('labCharCount');
      const activeSourceEl = document.getElementById('labTempMode');
      const contextPctEl = document.getElementById('labContextPct');
      const contextBarEl = document.getElementById('labContextBar');

      if (tokenCountEl) tokenCountEl.textContent = pieceCount;
      if (charCountEl) charCountEl.textContent = charCount;
      if (activeSourceEl) activeSourceEl.textContent = isCustom ? 'CUSTOM BOX' : preset.label.toUpperCase();
      if (contextPctEl) contextPctEl.textContent = `${pieceCount} / 4,096 (${pct.toFixed(2)}%)`;
      if (contextBarEl) contextBarEl.style.width = `${Math.max(pieceCount > 0 ? 3 : 0, pct)}%`;

      const pillStyles = [
        'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
        'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
        'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30',
        'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
        'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
      ];

      const chipsEl = document.getElementById('labTokenChips');
      if (chipsEl) {
        if (tokens.length === 0) {
          chipsEl.innerHTML = '<span class="text-xs theme-text-secondary italic">Type words to see numbered token pills...</span>';
        } else {
          chipsEl.innerHTML = tokens.map((tok, i) => {
            const id = getConsistentTokenId(tok);
            const style = pillStyles[i % pillStyles.length];
            return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono text-xs ${style}">
              <span>${escapeHtml(tok)}</span>
              <span class="text-[10px] opacity-65">#${id}</span>
            </span>`;
          }).join('');
        }
      }

      const guessesEl = document.getElementById('labNextTokenBars');
      const behaviorTagEl = document.getElementById('labTempBehaviorTag');
      const replyToneEl = document.getElementById('labReplyToneLabel');
      const replyTextEl = document.getElementById('labSampleReplyText');
      const replySourceEl = document.getElementById('labReplySourceTag');

      if (isCustom) {
        if (behaviorTagEl) behaviorTagEl.textContent = 'Offline Mode';
        if (guessesEl) {
          guessesEl.innerHTML = `
            <div class="p-3 rounded-xl border border-dashed theme-border text-[11px] theme-text-secondary leading-relaxed">
              Custom typing splits your words offline. Click any of the <strong>5 Quick Presets</strong> above to see live next-word probabilities.
            </div>
          `;
        }
        if (replyToneEl) replyToneEl.textContent = 'Offline Tokenizer';
        if (replyTextEl) {
          replyTextEl.innerHTML = `
            <span class="theme-text-secondary">AXON runs 100% offline without a cloud language model, so sample AI replies only respond to the 5 built-in presets.</span>
            <button type="button" onclick="clearCustomTokenizer()" class="mt-2 inline-block font-mono text-[10px] text-[#EA580C] font-semibold hover:underline">
              ← Return to ${preset.label}
            </button>
          `;
        }
        if (replySourceEl) replySourceEl.textContent = 'Custom Typing Box • Token counter active';
      } else {
        const guesses = preset.guesses[tier];
        const reply = preset.replies[tier];

        if (behaviorTagEl) {
          behaviorTagEl.textContent = tier === 'safe' ? 'High Certainty' : tier === 'wild' ? 'Wide Spread' : 'Balanced Odds';
        }

        if (guessesEl) {
          guessesEl.innerHTML = guesses.map((g, idx) => `
            <div class="space-y-1">
              <div class="flex justify-between font-mono text-[11px]">
                <span>"${escapeHtml(g.word)}"</span>
                <span class="font-semibold">${g.pct}%</span>
              </div>
              <div class="w-full h-2 rounded-full bg-zinc-300/40 dark:bg-zinc-700/50 overflow-hidden">
                <div class="h-full rounded-full transition-all duration-200 ${idx === 0 ? 'bg-[#EA580C]' : idx === 1 ? 'bg-[#0891B2]' : 'bg-emerald-500'}" style="width: ${g.pct}%"></div>
              </div>
            </div>
          `).join('');
        }

        if (replyToneEl) replyToneEl.textContent = reply.tone;
        if (replyTextEl) replyTextEl.textContent = reply.text;
        if (replySourceEl) replySourceEl.textContent = `${preset.label} • Adjust dial to test Safe, Balanced, or Wild`;
      }
    }

    /* ------------------------------------------------------------------------
6. MODULE 02: PROMPT BUILDER
       ------------------------------------------------------------------------ */
    const promptScenarios = {
      code: {
        baseLine: 'Task: Fix why my JavaScript button click counter stops updating after 10 clicks.',
        roleLine: 'Role: Act as a senior frontend JavaScript engineer mentoring a student.',
        cotLine: 'Thinking: Trace the variable state and event listener step by step before showing the fix.',
        formatLine: 'Rules: Return 3 short bullet points and one clean corrected code snippet.',
        vagueReply: 'Check your click variable or event listener in JavaScript. Sometimes a condition or scope issue stops it from counting past 10.',
        expertIntro: 'As a senior frontend engineer, I spotted why your counter stalls at 10:',
        cotSteps: [
          '1. Check if the counter variable is declared inside the click handler instead of outside.',
          '2. Verify there is no early return or string concatenation bug ("10" + 1).',
          '3. Update the DOM textContent immediately after incrementing.'
        ],
        bulletRules: [
          '• Keep `let count = 0` outside the click function.',
          '• Convert input values with `Number()` before adding.',
          '• Clean fix: `btn.onclick = () => { count++; out.textContent = count; };`'
        ]
      },
      design: {
        baseLine: 'Task: Review my mobile landing page so visitors can read and tap buttons easily.',
        roleLine: 'Role: Act as a lead mobile UI/UX designer focused on WCAG accessibility.',
        cotLine: 'Thinking: Evaluate text contrast, button spacing, and thumb reach step by step.',
        formatLine: 'Rules: Present findings as 3 actionable bullet improvements under 60 words.',
        vagueReply: 'Make sure your text is big enough to read on phones and add some padding around your buttons so users do not tap the wrong thing.',
        expertIntro: 'From a mobile UI/UX accessibility perspective, here is how to sharpen your layout:',
        cotSteps: [
          '1. Audit color contrast between button labels and backgrounds (aim for 4.5:1+).',
          '2. Measure tap target height so thumbs can hit buttons comfortably.',
          '3. Place primary actions within easy lower-screen thumb reach.'
        ],
        bulletRules: [
          '• Increase CTA button height to at least 44px with 12px outer spacing.',
          '• Pair high-contrast white text (#FFFFFF) on vibrant orange (#EA580C).',
          '• Stack multi-column cards vertically below 768px width.'
        ]
      },
      study: {
        baseLine: 'Task: Explain how Neural Processing Units (NPUs) help smartphones run AI.',
        roleLine: 'Role: Act as a Computer Science instructor explaining hardware to first-year students.',
        cotLine: 'Thinking: Compare CPU, GPU, and NPU roles step by step using a simple analogy.',
        formatLine: 'Rules: Summarize into 3 scannable takeaways with bold key terms.',
        vagueReply: 'An NPU is a special chip inside modern smartphones that helps run artificial intelligence features faster while saving battery.',
        expertIntro: 'Think of your phone’s chips as a specialized team working together on AI tasks:',
        cotSteps: [
          '1. The CPU acts as the general manager handling apps and screen taps.',
          '2. The GPU handles heavy graphics and massive parallel math.',
          '3. The NPU specializes in low-power AI math so features run offline without draining battery.'
        ],
        bulletRules: [
          '• **Speed:** Processes voice and camera AI in milliseconds.',
          '• **Battery:** Uses a fraction of the power of a desktop GPU.',
          '• **Privacy:** Keeps personal data directly on your phone.'
        ]
      }
    };

    function updatePromptArchitect() {
      const selectEl = document.getElementById('promptScenarioSelect');
      const roleCb = document.getElementById('toggleRole');
      const cotCb = document.getElementById('toggleCot');
      const formatCb = document.getElementById('toggleFormat');

      const key = selectEl ? selectEl.value : 'code';
      const data = promptScenarios[key] || promptScenarios.code;

      const hasRole = roleCb ? roleCb.checked : false;
      const hasCot = cotCb ? cotCb.checked : false;
      const hasFormat = formatCb ? formatCb.checked : false;

      const activeCount = (hasRole ? 1 : 0) + (hasCot ? 1 : 0) + (hasFormat ? 1 : 0);
      const score = 25 + activeCount * 25;

      const scoreValEl = document.getElementById('promptScoreValue');
      const scoreBarEl = document.getElementById('promptScoreBar');
      const scoreHintEl = document.getElementById('promptScoreHint');
      const badgeTagEl = document.getElementById('structuredBadgeTag');

      if (scoreValEl) scoreValEl.textContent = `${score}%`;
      if (scoreBarEl) scoreBarEl.style.width = `${score}%`;
      if (scoreHintEl) {
        scoreHintEl.textContent = `Base request (25%) + ${activeCount} technique${activeCount === 1 ? '' : 's'} active (${score}%)`;
      }
      if (badgeTagEl) {
        badgeTagEl.textContent = `${activeCount} MODULE${activeCount === 1 ? '' : 'S'} ON`;
      }

      const linesEl = document.getElementById('assembledPromptLines');
      if (linesEl) {
        let html = `<div class="p-2.5 rounded-xl theme-card border theme-border">${escapeHtml(data.baseLine)}</div>`;
        if (hasRole) {
          html += `<div class="p-2.5 rounded-xl bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/30">+ ${escapeHtml(data.roleLine)}</div>`;
        }
        if (hasCot) {
          html += `<div class="p-2.5 rounded-xl bg-orange-500/15 text-[#EA580C] border border-orange-500/30">+ ${escapeHtml(data.cotLine)}</div>`;
        }
        if (hasFormat) {
          html += `<div class="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">+ ${escapeHtml(data.formatLine)}</div>`;
        }
        linesEl.innerHTML = html;
      }

      const vagueEl = document.getElementById('vagueOutputText');
      const structuredEl = document.getElementById('structuredOutputText');

      if (vagueEl) vagueEl.textContent = data.vagueReply;

      if (structuredEl) {
        if (activeCount === 0) {
          structuredEl.innerHTML = `<p class="theme-text-secondary italic">${escapeHtml(data.vagueReply)} <span class="block mt-2 font-mono text-[10px] text-[#EA580C]">(Check boxes on the left to add expert framing, numbered steps, or bullet rules.)</span></p>`;
        } else {
          let replyHtml = '';
          if (hasRole) {
            replyHtml += `<p class="font-semibold text-violet-700 dark:text-violet-300">${escapeHtml(data.expertIntro)}</p>`;
          }
          if (hasCot) {
            replyHtml += `<div class="space-y-1 pl-2 border-l-2 border-[#EA580C]">${data.cotSteps.map(s => `<p>${escapeHtml(s)}</p>`).join('')}</div>`;
          }
          if (hasFormat) {
            replyHtml += `<div class="space-y-1 p-2.5 rounded-xl bg-emerald-500/10">${data.bulletRules.map(b => `<p>${escapeHtml(b)}</p>`).join('')}</div>`;
          }
          structuredEl.innerHTML = replyHtml;
        }
      }
    }

    function resetPromptArchitect() {
      const selectEl = document.getElementById('promptScenarioSelect');
      const roleCb = document.getElementById('toggleRole');
      const cotCb = document.getElementById('toggleCot');
      const formatCb = document.getElementById('toggleFormat');
      if (selectEl) selectEl.value = 'code';
      if (roleCb) roleCb.checked = true;
      if (cotCb) cotCb.checked = true;
      if (formatCb) formatCb.checked = false;
      updatePromptArchitect();
      showToast('Prompt Builder reset');
    }

    function copyPromptTemplate() {
      const selectEl = document.getElementById('promptScenarioSelect');
      const roleCb = document.getElementById('toggleRole');
      const cotCb = document.getElementById('toggleCot');
      const formatCb = document.getElementById('toggleFormat');

      const data = promptScenarios[selectEl ? selectEl.value : 'code'] || promptScenarios.code;
      const lines = [data.baseLine];
      if (roleCb && roleCb.checked) lines.push(data.roleLine);
      if (cotCb && cotCb.checked) lines.push(data.cotLine);
      if (formatCb && formatCb.checked) lines.push(data.formatLine);

      copyTextToClipboard(lines.join('
'), 'Assembled prompt copied');
    }

    /* ------------------------------------------------------------------------
7. MODULE 03: IMAGE UNBLURRER (DIFFUSION)
       ------------------------------------------------------------------------ */
    const diffusionPresets = [
      { name: 'Sunset Peaks' },
      { name: 'Neon Grid' },
      { name: 'Geometric Shapes' }
    ];

    function selectDiffusionPreset(index) {
      appState.diffusionPresetIndex = index;
      document.querySelectorAll('.diff-preset-btn').forEach(btn => {
        const isCurrent = Number(btn.dataset.diffPreset) === index;
        btn.className = isCurrent
          ? 'diff-preset-btn bg-[#EA580C] text-white px-3 py-2.5 rounded-xl text-xs font-medium text-center transition-all'
          : 'diff-preset-btn theme-card-subtle hover:border-[#EA580C] px-3 py-2.5 rounded-xl text-xs font-medium text-center transition-all';
      });
      const readoutEl = document.getElementById('diffusionPromptReadout');
      if (readoutEl) {
        readoutEl.textContent = `Scene: "${diffusionPresets[index].name}"`;
      }
      renderDiffusionCanvas();
    }

    function setDiffusionStep(step) {
      const slider = document.getElementById('diffusionStepSlider');
      if (slider) slider.value = String(step);
      renderDiffusionCanvas();
    }

    function resetDiffusion() {
      clearInterval(appState.autoDenoiseTimer);
      appState.diffusionPresetIndex = 0;
      selectDiffusionPreset(0);
      setDiffusionStep(18);
      showToast('Image Unblurrer reset');
    }

    function runAutoDenoise() {
      clearInterval(appState.autoDenoiseTimer);
      let current = 1;
      setDiffusionStep(current);

      appState.autoDenoiseTimer = setInterval(() => {
        current += 1;
        setDiffusionStep(current);
        if (current >= 50) {
          clearInterval(appState.autoDenoiseTimer);
          showToast('Image unblurred (Step 50 / 50)');
        }
      }, 45);
    }

    function drawCleanDiffusionScene(ctx, w, h, presetIdx) {
      ctx.save();
      if (presetIdx === 0) {
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#1E1B4B');
        sky.addColorStop(0.52, '#EA580C');
        sky.addColorStop(1, '#FDE047');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);

        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.48, Math.min(w, h) * 0.17, 0, Math.PI * 2);
        ctx.fillStyle = '#FEF08A';
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, h * 0.65);
        ctx.lineTo(w * 0.28, h * 0.42);
        ctx.lineTo(w * 0.55, h * 0.64);
        ctx.lineTo(w * 0.8, h * 0.38);
        ctx.lineTo(w, h * 0.6);
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = '#431407';
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, h * 0.78);
        ctx.lineTo(w * 0.42, h * 0.52);
        ctx.lineTo(w * 0.72, h * 0.75);
        ctx.lineTo(w, h * 0.58);
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = '#141413';
        ctx.fill();
      } else if (presetIdx === 1) {
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#090D16');
        bg.addColorStop(0.55, '#1E1B4B');
        bg.addColorStop(1, '#0891B2');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.42, Math.min(w, h) * 0.19, 0, Math.PI * 2);
        ctx.fillStyle = '#EA580C';
        ctx.fill();

        const horizonY = h * 0.56;
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(0, horizonY, w, h - horizonY);

        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 1.6;
        for (let i = -8; i <= 8; i++) {
          ctx.beginPath();
          ctx.moveTo(w * 0.5 + i * (w * 0.04), horizonY);
          ctx.lineTo(w * 0.5 + i * (w * 0.16), h);
          ctx.stroke();
        }
        for (let r = 1; r <= 6; r++) {
          const y = horizonY + Math.pow(r / 6, 1.6) * (h - horizonY);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = '#111010';
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 36) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 0; y < h; y += 36) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }

        ctx.fillStyle = '#EA580C';
        ctx.beginPath();
        ctx.arc(w * 0.34, h * 0.5, Math.min(w, h) * 0.22, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0891B2';
        ctx.fillRect(w * 0.48, h * 0.26, w * 0.24, h * 0.48);

        ctx.fillStyle = '#C8E134';
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h * 0.22);
        ctx.lineTo(w * 0.68, h * 0.74);
        ctx.lineTo(w * 0.32, h * 0.74);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    function renderDiffusionCanvas() {
      const canvas = document.getElementById('diffusionCanvas');
      if (!canvas) return;

      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(280, Math.floor(rect.width || 560));
      const height = Math.max(180, Math.floor(rect.height || 350));

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);

      const slider = document.getElementById('diffusionStepSlider');
      const step = slider ? parseInt(slider.value, 10) : 18;
      const noiseRatio = Math.max(0, Math.min(1, (50 - step) / 49));
      const noisePct = Math.round(noiseRatio * 100);

      const stepLabel = document.getElementById('diffusionStepLabel');
      const noiseBadge = document.getElementById('diffusionNoisePct');
      const stepCard = document.getElementById('diffusionStepCardVal');
      const clarityCard = document.getElementById('diffusionClarityState');
      const noiseCard = document.getElementById('diffusionNoiseCardVal');

      if (stepLabel) stepLabel.textContent = `Step ${step} / 50`;
      if (noiseBadge) noiseBadge.textContent = `Noise: ${noisePct}%`;
      if (stepCard) stepCard.textContent = `${step} / 50`;
      if (noiseCard) noiseCard.textContent = `${noisePct}%`;
      if (clarityCard) {
        clarityCard.textContent = step === 50 ? '100% Sharp' : step >= 32 ? 'Nearly Clear' : step >= 12 ? 'Clearing Up' : 'Heavy Static';
      }

      ctx.clearRect(0, 0, width, height);
      const blurPx = (noiseRatio * 18).toFixed(1);
      ctx.filter = noiseRatio > 0.02 ? `blur(${blurPx}px)` : 'none';
      drawCleanDiffusionScene(ctx, width, height, appState.diffusionPresetIndex);
      ctx.filter = 'none';

      if (noiseRatio > 0.005) {
        const blockSize = Math.max(4, Math.round(4 + noiseRatio * 18));
        const palette = ['#EA580C', '#0891B2', '#C8E134', '#A855F7', '#F4F4F2', '#141413'];
        ctx.globalAlpha = Math.pow(noiseRatio, 0.85);

        let seed = step * 97 + appState.diffusionPresetIndex * 31;
        for (let y = 0; y < height; y += blockSize) {
          for (let x = 0; x < width; x += blockSize) {
            seed = (seed * 1664525 + 1013904223) % 4294967296;
            ctx.fillStyle = palette[seed % palette.length];
            ctx.fillRect(x, y, blockSize, blockSize);
          }
        }
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    }

    /* ------------------------------------------------------------------------
8. MODULE 04: AI VISION & WORD MAP
       ------------------------------------------------------------------------ */
    const visionObjects = [
      {
        name: 'Laptop Computer',
        confidence: 97,
        coords: 'X: 165, Y: 138 (210 × 128 px)',
        color: '#C8E134',
        reason: 'Detected a hinged rectangular screen bezel, glowing blue display panel, and angled keyboard base.'
      },
      {
        name: 'Coffee Mug',
        confidence: 93,
        coords: 'X: 425, Y: 212 (54 × 68 px)',
        color: '#F59E0B',
        reason: 'Recognized the cylindrical ceramic body, side C-shaped handle, and rising steam curves.'
      },
      {
        name: 'Potted Plant',
        confidence: 91,
        coords: 'X: 68, Y: 152 (44 × 128 px)',
        color: '#34D399',
        reason: 'Matched clustered green leaf blades emerging from a tapered terracotta pot on the desk.'
      },
      {
        name: 'Spiral Notebook',
        confidence: 88,
        coords: 'X: 515, Y: 232 (76 × 48 px)',
        color: '#38BDF8',
        reason: 'Identified flat rectangular paper pages with horizontal ruled lines resting near the right edge.'
      }
    ];

    function switchPerceptionMode(mode) {
      appState.perceptionMode = mode;
      const visionPane = document.getElementById('perception-vision-pane');
      const vectorPane = document.getElementById('perception-vector-pane');
      const visionBtn = document.getElementById('percModeVisionBtn');
      const vectorBtn = document.getElementById('percModeVectorBtn');

      if (visionPane) visionPane.classList.toggle('hidden', mode !== 'vision');
      if (vectorPane) vectorPane.classList.toggle('hidden', mode !== 'vector');

      if (visionBtn) {
        visionBtn.className = mode === 'vision'
          ? 'px-4 py-2 rounded-full text-xs font-medium bg-[#EA580C] text-white transition-all'
          : 'px-4 py-2 rounded-full text-xs font-medium theme-text-secondary hover:text-orange-500 transition-all';
      }
      if (vectorBtn) {
        vectorBtn.className = mode === 'vector'
          ? 'px-4 py-2 rounded-full text-xs font-medium bg-[#EA580C] text-white transition-all'
          : 'px-4 py-2 rounded-full text-xs font-medium theme-text-secondary hover:text-orange-500 transition-all';
      }

      if (mode === 'vector') {
        setTimeout(renderVectorCanvas, 30);
      }
    }

    function inspectVisionObject(index) {
      appState.selectedVisionObj = index;
      const obj = visionObjects[index] || visionObjects[0];

      document.querySelectorAll('.cv-bbox-btn').forEach(btn => {
        const isCurrent = Number(btn.dataset.bbox) === index;
        if (isCurrent) {
          btn.classList.add('ring-4', 'ring-white/75', 'scale-[1.02]');
        } else {
          btn.classList.remove('ring-4', 'ring-white/75', 'scale-[1.02]');
        }
      });

      const inspectorEl = document.getElementById('visionInspectorCard');
      if (inspectorEl) {
        inspectorEl.innerHTML = `
          <div class="flex items-center justify-between">
            <span class="font-mono text-[10px] uppercase text-[#0891B2] font-semibold">SELECTED OBJECT</span>
            <span class="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#C8E134] text-[#111010]">${obj.confidence}% SURE</span>
          </div>
          <h3 class="display-serif text-3xl">${obj.name}</h3>
          <div class="font-mono text-[11px] theme-text-secondary p-2.5 rounded-xl theme-card border theme-border">
            BOUNDING BOX: ${obj.coords}
          </div>
          <p class="text-xs theme-text-secondary leading-relaxed">
            <strong class="text-[var(--text-primary)]">Why AI recognized it:</strong> ${obj.reason}
          </p>
        `;
      }
    }

    function filterVisionBoxes() {
      const slider = document.getElementById('visionThreshSlider');
      const valEl = document.getElementById('visionThreshVal');
      const threshold = slider ? parseInt(slider.value, 10) : 80;
      if (valEl) valEl.textContent = `${threshold}%`;

      document.querySelectorAll('.cv-bbox-btn').forEach(btn => {
        const idx = Number(btn.dataset.bbox);
        const obj = visionObjects[idx];
        const visible = obj && obj.confidence >= threshold;
        btn.classList.toggle('opacity-20', !visible);
        btn.classList.toggle('pointer-events-none', !visible);
      });
    }

    const vectorNodes = [
      { word: 'Laptop', x: 0.22, y: 0.26, group: 'Tech', color: '#38BDF8' },
      { word: 'Code', x: 0.34, y: 0.33, group: 'Tech', color: '#38BDF8' },
      { word: 'Phone', x: 0.26, y: 0.42, group: 'Tech', color: '#38BDF8' },
      { word: 'Coffee', x: 0.74, y: 0.28, group: 'Cafe', color: '#F59E0B' },
      { word: 'Espresso', x: 0.82, y: 0.38, group: 'Cafe', color: '#F59E0B' },
      { word: 'Sunrise', x: 0.68, y: 0.74, group: 'Nature', color: '#34D399' },
      { word: 'Mountain', x: 0.80, y: 0.68, group: 'Nature', color: '#34D399' },
      { word: 'Ocean', x: 0.62, y: 0.82, group: 'Nature', color: '#34D399' }
    ];

    function selectVectorWord(word) {
      const pair = appState.selectedVectorWords;
      if (pair[1] === word) return;
      appState.selectedVectorWords = [pair[1], word];
      renderVectorCanvas();
    }

    function handleVectorCanvasClick(event) {
      const canvas = document.getElementById('vectorSpaceCanvas');
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const clickX = (event.clientX - rect.left) / rect.width;
      const clickY = (event.clientY - rect.top) / rect.height;

      let closest = null;
      let bestDist = 0.14;
      vectorNodes.forEach(node => {
        const d = Math.hypot(node.x - clickX, node.y - clickY);
        if (d < bestDist) {
          bestDist = d;
          closest = node.word;
        }
      });

      if (closest) {
        selectVectorWord(closest);
      }
    }

    function renderVectorCanvas() {
      const canvas = document.getElementById('vectorSpaceCanvas');
      const chipsContainer = document.getElementById('vectorWordChips');
      const [w1, w2] = appState.selectedVectorWords;

      if (chipsContainer) {
        chipsContainer.innerHTML = vectorNodes.map(node => {
          const isSelected = node.word === w1 || node.word === w2;
          return `<button type="button" onclick="selectVectorWord('${node.word}')" class="px-3 py-1.5 rounded-full font-mono text-xs transition-all ${
            isSelected
              ? 'bg-[#EA580C] text-white font-semibold shadow-sm'
              : 'theme-card-subtle hover:border-[#EA580C]'
          }">${node.word}</button>`;
        }).join('');
      }

      const nodeA = vectorNodes.find(n => n.word === w1) || vectorNodes[0];
      const nodeB = vectorNodes.find(n => n.word === w2) || vectorNodes[1];
      const dist = Math.hypot(nodeA.x - nodeB.x, nodeA.y - nodeB.y);
      const similarityPct = Math.max(12, Math.min(99, Math.round((1 - dist / 0.95) * 100)));

      const pairEl = document.getElementById('vectorComparedPair');
      const scoreEl = document.getElementById('vectorCosineScore');
      const distEl = document.getElementById('vectorGridDistance');
      const expEl = document.getElementById('vectorExplanation');

      if (pairEl) pairEl.textContent = `${nodeA.word} ↔ ${nodeB.word}`;
      if (scoreEl) scoreEl.textContent = `${similarityPct}%`;
      if (distEl) distEl.textContent = `${dist.toFixed(2)} units`;
      if (expEl) {
        if (nodeA.group === nodeB.group) {
          expEl.textContent = `"${nodeA.word}" and "${nodeB.word}" sit close together in the ${nodeA.group} cluster because the AI learned they share related meanings.`;
        } else {
          expEl.textContent = `"${nodeA.word}" (${nodeA.group}) and "${nodeB.word}" (${nodeB.group}) are far apart on the grid because they belong to different topic clusters.`;
        }
      }

      if (!canvas) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(280, Math.floor(rect.width - 24 || 520));
      const height = Math.max(180, Math.floor(rect.height - 24 || 320));

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 1; gx < 6; gx++) {
        ctx.beginPath();
        ctx.moveTo((width / 6) * gx, 0);
        ctx.lineTo((width / 6) * gx, height);
        ctx.stroke();
      }
      for (let gy = 1; gy < 4; gy++) {
        ctx.beginPath();
        ctx.moveTo(0, (height / 4) * gy);
        ctx.lineTo(width, (height / 4) * gy);
        ctx.stroke();
      }

      const ax = nodeA.x * width;
      const ay = nodeA.y * height;
      const bx = nodeB.x * width;
      const by = nodeB.y * height;

      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = '#EA580C';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.restore();

      const midX = (ax + bx) / 2;
      const midY = (ay + by) / 2;
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.roundRect(midX - 24, midY - 11, 48, 22, 11);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${similarityPct}%`, midX, midY + 3.5);
      ctx.textAlign = 'left';

      vectorNodes.forEach(node => {
        const cx = node.x * width;
        const cy = node.y * height;
        const isSelected = node.word === w1 || node.word === w2;

        ctx.beginPath();
        ctx.arc(cx, cy, isSelected ? 15 : 11, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? 'rgba(234, 88, 12, 0.28)' : 'rgba(255, 255, 255, 0.08)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, cy, isSelected ? 7 : 5.5, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? '#EA580C' : node.color;
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = isSelected ? 2 : 1.2;
        ctx.stroke();

        ctx.font = isSelected ? '700 12px "Inter", sans-serif' : '500 11px "Inter", sans-serif';
        ctx.fillStyle = isSelected ? '#FFFFFF' : '#D4D4D8';
        ctx.fillText(node.word, cx + 10, cy + 4);
      });

      ctx.restore();
    }

    /* ------------------------------------------------------------------------
9. MODULE 05: PHONE CHIP VS. CLOUD (CLOUD VS. EDGE NPU)
       ------------------------------------------------------------------------ */
    const edgeWorkloads = {
      voice: {
        edge: { latency: '12 ms', latencyNote: 'Instant on-device reply', battery: 'LOW DRAIN', batteryNote: 'Efficient built-in AI chip', privacy: '100%' },
        cloud: { latency: '380 ms', latencyNote: 'Audio uploaded to server', battery: 'MODERATE DRAIN', batteryNote: 'Uses cellular/Wi-Fi radio', privacy: '45%' }
      },
      camera: {
        edge: { latency: '18 ms', latencyNote: 'Live 60fps viewfinder overlay', battery: 'LOW DRAIN', batteryNote: 'Dedicated NPU vision cores', privacy: '100%' },
        cloud: { latency: '540 ms', latencyNote: 'Frame upload + download lag', battery: 'HIGH DRAIN', batteryNote: 'Continuous camera + network', privacy: '40%' }
      },
      vision: {
        edge: { latency: '45 ms', latencyNote: 'Fast local photo cleanup', battery: 'LOW DRAIN', batteryNote: 'Runs in under 1 second', privacy: '100%' },
        cloud: { latency: '890 ms', latencyNote: 'Uploads full-res photo first', battery: 'HIGH DRAIN', batteryNote: 'Heavy data transfer', privacy: '35%' }
      }
    };

    function setEdgeMode(mode) {
      appState.edgeExecutionMode = mode;
      const edgeBtn = document.getElementById('btnExecEdge');
      const cloudBtn = document.getElementById('btnExecCloud');

      if (edgeBtn) {
        edgeBtn.className = mode === 'edge'
          ? 'py-3 px-3 rounded-xl text-xs font-semibold bg-[#EA580C] text-white shadow-sm transition-all'
          : 'py-3 px-3 rounded-xl text-xs font-semibold theme-text-secondary hover:text-orange-500 transition-all';
      }
      if (cloudBtn) {
        cloudBtn.className = mode === 'cloud'
          ? 'py-3 px-3 rounded-xl text-xs font-semibold bg-[#EA580C] text-white shadow-sm transition-all'
          : 'py-3 px-3 rounded-xl text-xs font-semibold theme-text-secondary hover:text-orange-500 transition-all';
      }
      updateEdgeSimulator();
    }

    function updateEdgeSimulator() {
      const taskSelect = document.getElementById('edgeTaskSelect');
      const offlineCb = document.getElementById('edgeOfflineToggle');
      const taskKey = taskSelect ? taskSelect.value : 'voice';
      const isOffline = offlineCb ? offlineCb.checked : false;
      const isEdge = appState.edgeExecutionMode === 'edge';

      const taskData = (edgeWorkloads[taskKey] || edgeWorkloads.voice)[isEdge ? 'edge' : 'cloud'];

      const pathStatus = document.getElementById('edgePathStatus');
      const targetNode = document.getElementById('edgeTargetNode');
      const latVal = document.getElementById('edgeLatencyVal');
      const latNote = document.getElementById('edgeLatencyNote');
      const batVal = document.getElementById('edgeBatteryVal');
      const batNote = document.getElementById('edgeBatteryNote');
      const netVal = document.getElementById('edgeNetworkVal');
      const netNote = document.getElementById('edgeNetworkNote');
      const privVal = document.getElementById('edgePrivacyVal');
      const privNote = document.getElementById('edgePrivacyNote');

      if (isEdge) {
        if (pathStatus) pathStatus.textContent = 'STAYS ON DEVICE';
        if (targetNode) {
          targetNode.textContent = 'Phone AI Chip';
          targetNode.className = 'px-3.5 py-2.5 rounded-xl bg-[#C8E134] text-[#111010] font-mono text-xs font-bold';
        }
        if (latVal) latVal.textContent = taskData.latency;
        if (latNote) latNote.textContent = taskData.latencyNote;
        if (batVal) batVal.textContent = taskData.battery;
        if (batNote) batNote.textContent = taskData.batteryNote;
        if (netVal) {
          netVal.textContent = 'AVAILABLE OFFLINE';
          netVal.className = 'font-mono text-sm font-bold text-[#0891B2] mt-2';
        }
        if (netNote) netNote.textContent = isOffline ? 'Still working in Airplane Mode!' : 'Works with zero internet';
        if (privVal) privVal.textContent = taskData.privacy;
        if (privNote) privNote.textContent = 'Data never leaves your phone';
      } else {
        if (pathStatus) pathStatus.textContent = isOffline ? 'CONNECTION BLOCKED' : 'SENT OVER INTERNET';
        if (targetNode) {
          targetNode.textContent = 'Cloud Data Center';
          targetNode.className = 'px-3.5 py-2.5 rounded-xl bg-[#0891B2] text-white font-mono text-xs font-bold';
        }
        if (latVal) latVal.textContent = isOffline ? 'OFFLINE' : taskData.latency;
        if (latNote) latNote.textContent = isOffline ? 'Cannot reach cloud server' : taskData.latencyNote;
        if (batVal) batVal.textContent = taskData.battery;
        if (batNote) batNote.textContent = taskData.batteryNote;
        if (netVal) {
          netVal.textContent = isOffline ? 'FAILED (NO WI-FI)' : 'REQUIRES INTERNET';
          netVal.className = `font-mono text-sm font-bold mt-2 ${isOffline ? 'text-rose-500' : 'text-[#EA580C]'}`;
        }
        if (netNote) netNote.textContent = isOffline ? 'Turn off Airplane Mode to connect' : 'Needs active Wi-Fi or data';
        if (privVal) privVal.textContent = taskData.privacy;
        if (privNote) privNote.textContent = 'Processed on external servers';
      }
    }

    /* ------------------------------------------------------------------------
10. VIEW 04: FIELD GUIDE & ETHICS DICTIONARY
       ------------------------------------------------------------------------ */
    const glossaryTerms = [
      {
        term: 'Tokens',
        category: 'Language',
        definition: 'Small chunks of text—such as whole words, parts of long words, or punctuation marks—that an AI converts into numbers so it can read sentences.'
      },
      {
        term: 'Embeddings',
        category: 'Language',
        definition: 'A way for AI to turn words into map coordinates so ideas with similar meanings (like "Laptop" and "Code") sit close together.'
      },
      {
        term: 'Temperature',
        category: 'Language',
        definition: 'A setting from 0.0 to 1.5 that controls how safe or adventurous an AI’s word choices are. Low values stay factual; high values get more creative.'
      },
      {
        term: 'CFG Scale',
        category: 'Vision',
        definition: 'Classifier-Free Guidance—a dial in image generators that controls how strictly the picture sticks to your typed prompt versus exploring freely.'
      },
      {
        term: 'Diffusion',
        category: 'Vision',
        definition: 'The step-by-step process image generators use to turn random static dots into a sharp, detailed illustration matching your text.'
      },
      {
        term: 'Quantization',
        category: 'Hardware',
        definition: 'Compressing a large AI model’s numbers so it takes up much less memory and runs smoothly on a phone’s built-in chip.'
      },
      {
        term: 'NPU (Phone AI Chip)',
        category: 'Hardware',
        definition: 'Neural Processing Unit—a specialized, battery-friendly processor inside modern phones and laptops designed to run AI tasks offline.'
      },
      {
        term: 'Latency',
        category: 'Hardware',
        definition: 'The delay measured in milliseconds (ms) between sending a request to an AI and seeing the first part of its answer appear.'
      },
      {
        term: 'Hallucinations',
        category: 'Ethics',
        definition: 'When an AI confidently invents false facts, fake citations, or wrong answers because it is predicting likely-sounding words rather than checking a database.'
      },
      {
        term: 'C2PA Watermarking',
        category: 'Ethics',
        definition: 'Digital nutrition labels attached to photos and videos that show whether an image was captured by a real camera or generated by AI.'
      }
    ];

    function setGlossaryCategory(category) {
      appState.glossaryCategory = category;
      document.querySelectorAll('.guide-cat-btn').forEach(btn => {
        const isCurrent = btn.dataset.guideCat === category;
        btn.className = isCurrent
          ? 'guide-cat-btn px-4 py-2 rounded-full text-xs font-medium bg-[#EA580C] text-white whitespace-nowrap'
          : 'guide-cat-btn theme-card px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap hover:border-[#EA580C]';
      });
      renderGlossary();
    }

    function toggleBookmarkTerm(term) {
      if (appState.bookmarkedTerms.has(term)) {
        appState.bookmarkedTerms.delete(term);
        showToast(`Removed "${term}" from saved`);
      } else {
        appState.bookmarkedTerms.add(term);
        showToast(`Saved "${term}"`);
      }
      try {
        localStorage.setItem('axon_bookmarks', JSON.stringify(Array.from(appState.bookmarkedTerms)));
      } catch (e) {}
      renderGlossary();
    }

    function renderGlossary() {
      const grid = document.getElementById('glossaryGrid');
      const searchInput = document.getElementById('glossarySearchInput');
      const countBadge = document.getElementById('bookmarkCountBadge');

      if (countBadge) countBadge.textContent = appState.bookmarkedTerms.size;
      if (!grid) return;

      const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      const activeCat = appState.glossaryCategory;

      const filtered = glossaryTerms.filter(item => {
        const matchesCat =
          activeCat === 'All' ||
          (activeCat === 'Bookmarked' && appState.bookmarkedTerms.has(item.term)) ||
          item.category === activeCat;

        const matchesQuery =
          !query ||
          item.term.toLowerCase().includes(query) ||
          item.definition.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query);

        return matchesCat && matchesQuery;
      });

      if (filtered.length === 0) {
        grid.innerHTML = `
          <div class="col-span-full theme-card rounded-3xl p-8 text-center">
            <p class="font-mono text-xs theme-text-secondary">No matching AI words found. Try clearing your search or switching categories.</p>
          </div>
        `;
        return;
      }

      grid.innerHTML = filtered.map(item => {
        const isSaved = appState.bookmarkedTerms.has(item.term);
        return `
          <article class="theme-card rounded-3xl p-6 flex flex-col justify-between space-y-4">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <span class="font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-500/15 text-[#EA580C] font-semibold">
                  ${escapeHtml(item.category)}
                </span>
                <button
                  type="button"
                  onclick="toggleBookmarkTerm('${escapeHtml(item.term)}')"
                  aria-label="Bookmark ${escapeHtml(item.term)}"
                  class="font-mono text-xs px-2.5 py-1 rounded-full transition-colors ${isSaved ? 'bg-[#C8E134] text-[#111010] font-bold' : 'theme-card-subtle theme-text-secondary hover:text-[#EA580C]'}"
                >
                  ${isSaved ? '★ Saved' : '☆ Save'}
                </button>
              </div>
              <h3 class="display-serif text-3xl">${escapeHtml(item.term)}</h3>
              <p class="text-xs theme-text-secondary leading-relaxed">${escapeHtml(item.definition)}</p>
            </div>
          </article>
        `;
      }).join('');
    }

    /* ------------------------------------------------------------------------
11. INITIALIZATION & GLOBAL EXPORTS
       ------------------------------------------------------------------------ */
    window.onload = function () {
      try {
        const savedTheme = localStorage.getItem('axon_theme');
        if (savedTheme === 'dark') {
          applyTheme(true);
        }
        const savedBookmarks = JSON.parse(localStorage.getItem('axon_bookmarks') || 'null');
        if (Array.isArray(savedBookmarks)) {
          appState.bookmarkedTerms = new Set(savedBookmarks);
        }
      } catch (e) {}

      setHomeStackTab(0);
      selectTokenizerPreset(0);
      updatePromptArchitect();
      selectDiffusionPreset(0);
      inspectVisionObject(0);
      filterVisionBoxes();
      renderVectorCanvas();
      updateEdgeSimulator();
      renderGlossary();
    };

    window.addEventListener('resize', () => {
      if (appState.currentPage === 'lab') {
        renderDiffusionCanvas();
        renderVectorCanvas();
      }
    });

    Object.assign(window, {
      navigateTo,
      toggleTheme,
      toggleMobileMenu,
      setHomeStackTab,
      openLabModule,
      handleHeroPromptSubmit,
      cycleShowcaseHighlight,
      switchLabModule,
      selectTokenizerPreset,
      activateCustomTokenizer,
      clearCustomTokenizer,
      resetTokenizer,
      copyActiveTokenizerText,
      updateTokenizerLab,
      updatePromptArchitect,
      resetPromptArchitect,
      copyPromptTemplate,
      selectDiffusionPreset,
      setDiffusionStep,
      resetDiffusion,
      runAutoDenoise,
      renderDiffusionCanvas,
      switchPerceptionMode,
      inspectVisionObject,
      filterVisionBoxes,
      selectVectorWord,
      handleVectorCanvasClick,
      renderVectorCanvas,
      setEdgeMode,
      updateEdgeSimulator,
      setGlossaryCategory,
      toggleBookmarkTerm,
      renderGlossary
    });

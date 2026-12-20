/**
 * Main Coordinator for UHI Protocol Web 4.0 Dashboard
 */
document.addEventListener('DOMContentLoaded', () => {
  // Application State
  const state = {
    totalSupply: 1000000000.0,
    treasuryBalance: 10000000.0,
    basePayout: 500.0,
    currentMultiplier: 1.25,
    conwayStats: null,
    wallet: null,
    isClaimed: false,
    services: [
      {
        id: 0,
        title: "Tesla Optimus Fleet - Automated Assembly Work",
        desc: "Autonomous robotics actuation for smart manufacturing lines.",
        cost: 50.0,
        tax: 5.0,
        category: "ROBOTICS",
        invocations: 1240
      },
      {
        id: 1,
        title: "DeepSeek AI Multi-Modal Inference Cluster",
        desc: "Decentralized GPU reasoning & code generation cluster.",
        cost: 10.0,
        tax: 1.0,
        category: "AI_INFERENCE",
        invocations: 8520
      },
      {
        id: 2,
        title: "Autonomous Drone Logistics & Delivery",
        desc: "Last-mile smart air cargo routing & payload delivery.",
        cost: 25.0,
        tax: 2.5,
        category: "ROBOTICS",
        invocations: 410
      }
    ]
  };

  // UI Elements
  const elTotalSupply = document.getElementById('metric-total-supply');
  const elTreasury = document.getElementById('metric-treasury-balance');
  const elConwayNodes = document.getElementById('metric-conway-nodes');
  const elConwayDensity = document.getElementById('metric-conway-density');
  const elMultiplier = document.getElementById('metric-multiplier');
  const elGenBadge = document.getElementById('conway-gen-badge');

  const elEffectivePayout = document.getElementById('display-effective-payout');
  const elBasePayout = document.getElementById('display-base-payout');
  const elMultiplierBoost = document.getElementById('display-multiplier-boost');

  const claimBtn = document.getElementById('claim-uhi-btn');
  const claimStatusMsg = document.getElementById('claim-status-msg');

  const qrWrapper = document.getElementById('qr-code-svg-wrapper');
  const qrTargetInput = document.getElementById('qr-target-text');
  const regenQrBtn = document.getElementById('regen-qr-btn');
  const copyQrBtn = document.getElementById('copy-qr-btn');

  const servicesContainer = document.getElementById('services-container');

  // Explicitly distinguish illustrative figures from verified on-chain balances.
  ['metric-total-supply','metric-treasury-balance','metric-citizens'].forEach(id => { const el = document.getElementById(id); if (el) el.innerText = 'Not verified'; });

  // Initialize QR Code (safe SVG DOM parsing — avoids innerHTML injection)
  function renderQr(text) {
    if (window.NativeQrSvg && qrWrapper) {
      const svgMarkup = window.NativeQrSvg.createQrSvg(text, 160);
      const parsed = new DOMParser().parseFromString(svgMarkup, 'image/svg+xml');
      const svgEl = parsed.documentElement;
      if (svgEl && svgEl.nodeName.toLowerCase() === 'svg') {
        qrWrapper.replaceChildren(document.importNode(svgEl, true));
      }
    }
  }
  renderQr(qrTargetInput.value);

  regenQrBtn.addEventListener('click', () => {
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    const randomSalt = 100000 + (buf[0] % 900000);
    const updated = `uhi://claim?principal=citizen-${randomSalt}&epoch=1&multiplier=${state.currentMultiplier}`;
    qrTargetInput.value = updated;
    renderQr(updated);
  });

  copyQrBtn.addEventListener('click', () => {
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      copyQrBtn.innerText = 'Copy unavailable';
      setTimeout(() => { copyQrBtn.innerText = 'Copy Payload'; }, 1500);
      return;
    }
    navigator.clipboard.writeText(qrTargetInput.value).then(() => {
      copyQrBtn.innerText = 'Copied!';
      setTimeout(() => { copyQrBtn.innerText = 'Copy Payload'; }, 1500);
    }).catch(() => {
      copyQrBtn.innerText = 'Copy failed';
      setTimeout(() => { copyQrBtn.innerText = 'Copy Payload'; }, 1500);
    });
  });

  // Initialize Conway Engine
  const conway = new window.ConwayGrid('conway-canvas', (stats) => {
    state.conwayStats = stats;
    state.currentMultiplier = parseFloat(stats.multiplier);

    // Update UI elements
    elConwayNodes.innerText = `${stats.alive} / 256 Nodes`;
    elConwayDensity.textContent = `Density: ${stats.densityPct}% • Entropy: ${stats.entropy}`;
    elGenBadge.innerText = `Gen: ${stats.generation}`;

    const boostPct = Math.round((state.currentMultiplier - 1.0) * 100);
    elMultiplier.innerText = `${state.currentMultiplier}x (${100 + boostPct}%)`;
    elMultiplierBoost.innerText = `+${boostPct}% (${state.currentMultiplier}x)`;

    const effective = (state.basePayout * state.currentMultiplier).toFixed(2);
    elEffectivePayout.innerText = effective;
  });

  document.getElementById('conway-step-btn').addEventListener('click', () => conway.step());
  document.getElementById('conway-toggle-run-btn').addEventListener('click', (e) => {
    const isRunning = conway.toggleRun();
    e.target.textContent = isRunning ? 'Pause ❚❚' : 'Auto-Simulate ►';
  });
  document.getElementById('conway-seed-glider-btn').addEventListener('click', () => conway.seedGlider());
  document.getElementById('conway-seed-acorn-btn').addEventListener('click', () => conway.seedAcorn());

  // Initialize Multi-Wallet
  const walletModal = document.getElementById('wallet-modal-overlay');
  const walletBtn = document.getElementById('wallet-connect-btn');
  const walletBtnLabel = document.getElementById('wallet-btn-label');
  const closeWalletModalBtn = document.getElementById('close-wallet-modal-btn');

  const walletAdapter = new window.MultiWalletAdapter((acc) => {
    state.wallet = acc;
    if (acc.isConnected) {
      const shortP = `${acc.principal.slice(0, 5)}...${acc.principal.slice(-4)}`;
      walletBtnLabel.innerText = `${acc.wallet}: ${shortP}`;
      walletBtn.style.background = 'linear-gradient(135deg, #10b981, #00f3ff)';
      qrTargetInput.value = `uhi://claim?principal=${acc.principal}&amount=${elEffectivePayout.innerText}`;
      renderQr(qrTargetInput.value);
    } else {
      walletBtnLabel.innerText = 'Connect Multi-Wallet';
      walletBtn.style.background = '';
    }
  });

  walletBtn.addEventListener('click', () => {
    if (state.wallet && state.wallet.isConnected) {
      if (confirm(`Connected to ${state.wallet.wallet}. Disconnect?`)) {
        walletAdapter.disconnect();
      }
    } else {
      walletModal.classList.add('open');
    }
  });

  closeWalletModalBtn.addEventListener('click', () => {
    walletModal.classList.remove('open');
  });

  document.querySelectorAll('.wallet-opt-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const type = btn.getAttribute('data-wallet');
      await walletAdapter.connect(type);
      walletModal.classList.remove('open');
    });
  });

  // Render x402 AI Bazaar Services using safe DOM construction (no innerHTML injection)
  function renderServices() {
    servicesContainer.replaceChildren();
    state.services.forEach(srv => {
      const card = document.createElement('div');
      card.className = 'service-card';

      const meta = document.createElement('div');
      meta.className = 'service-meta';

      const heading = document.createElement('h4');
      heading.textContent = srv.title;

      const desc = document.createElement('p');
      desc.textContent = srv.desc;

      const tags = document.createElement('div');
      const costTag = document.createElement('span');
      costTag.className = 'service-cost-tag';
      costTag.textContent = `${srv.cost} UHI / call`;

      const taxTag = document.createElement('span');
      taxTag.className = 'service-cost-tag tax-badge';
      taxTag.textContent = `+${srv.tax} UHI (10% UHI Tax)`;

      tags.append(costTag, taxTag);
      meta.append(heading, desc, tags);

      const btn = document.createElement('button');
      btn.className = 'glow-button invoke-service-btn';
      btn.setAttribute('data-id', String(srv.id));
      btn.textContent = 'Execute Call';
      btn.addEventListener('click', () => {
        alert('Service settlement is unavailable: no verified on-chain ledger payment adapter is connected.');
      });

      card.append(meta, btn);
      servicesContainer.appendChild(card);
    });
  }
  renderServices();

  // UHI Claim Action
  claimBtn.addEventListener('click', () => {
    claimStatusMsg.className = 'status-msg error';
    claimStatusMsg.innerText = 'Claiming is unavailable until verified on-chain distribution, identity and cryptographic proof verification are connected.';
  });

  // Multimodal AI Assistant Widget
  const orbToggle = document.getElementById('assistant-orb-toggle');
  const asstWindow = document.getElementById('assistant-window');
  const closeAsstBtn = document.getElementById('close-assistant-btn');

  orbToggle.addEventListener('click', () => {
    asstWindow.classList.toggle('open');
  });
  closeAsstBtn.addEventListener('click', () => {
    asstWindow.classList.remove('open');
  });

  new window.UhiAiAssistant(
    'asst-chat-body',
    'asst-input-text',
    'speech-mic-btn',
    'asst-send-btn'
  );
});

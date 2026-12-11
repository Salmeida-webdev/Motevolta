(() => {
  const API_BASE = "https://motevolta-api.aresta-mobilidade.workers.dev";
  const LOGIN_USERS = [
    { id: "demo-criador", name: "Lia Monteiro", role: "creator", roleName: "Criadora", caption: "Cria e edita materiais" },
    { id: "demo-revisor", name: "Caio Nascimento", role: "reviewer", roleName: "Revisor", caption: "Analisa e aprova" },
    { id: "demo-admin", name: "Nara Albuquerque", role: "admin", roleName: "Administradora", caption: "Acesso completo" }
  ];
  const NAV = [
    { id: "home", label: "Visão geral", icon: "home" },
    { id: "campaigns", label: "Campanhas", icon: "campaign" },
    { id: "studio", label: "Criar materiais", icon: "spark" },
    { id: "review", label: "Revisão", icon: "review" },
    { id: "library", label: "Biblioteca", icon: "library", caption: "INTELIGÊNCIA" },
    { id: "results", label: "Resultados", icon: "chart" },
    { id: "admin", label: "Equipe e IA", icon: "settings", admin: true }
  ];
  const ICONS = {
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/><path d="m9 21 0-7h6v7"/>',
    campaign: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9h13M7 13h9M7 17h5"/><path d="m3 8-2-2 2-2"/>',
    spark: '<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8zM5 2l.8 2.2L8 5l-2.2.8L5 8l-.8-2.2L2 5l2.2-.8z"/>',
    review: '<path d="M9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/><path d="m7 11 1.5 1.5"/>',
    library: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 10h6"/>',
    chart: '<path d="M4 20V9M10 20V4M16 20v-7M22 20V7"/><path d="M2 20h21"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1a1.7 1.7 0 1 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.3a1.7 1.7 0 1 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 1 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9h-.3a1.7 1.7 0 1 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 1 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2v-.3a1.7 1.7 0 1 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 1 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.3a1.7 1.7 0 1 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2 2.9z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    logout: '<path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    edit: '<path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16z"/>',
    compare: '<path d="M8 4H4v16h4M16 4h4v16h-4M9 8h6M9 12h6M9 16h6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    arrowUp: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    warning: '<path d="m10.3 3.9-8.1 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.8-3.1l-8.1-14a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    note: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    bolt: '<path d="m13 2-3 8h7l-6 12 1-9H5z"/>',
    book: '<path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    sparkLine: '<path d="m12 2 1.4 7.6L21 12l-7.6 1.4L12 21l-1.4-7.6L3 12l7.6-2.4z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    trend: '<path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'
  };

  const state = {
    token: localStorage.getItem("motevolta_token") || "",
    user: null,
    data: null,
    page: "home",
    filter: "all",
    query: "",
    libraryTab: "creatives",
    loginRole: "demo-criador",
    selectedCampaign: "",
    selectedImageRatio: "4:3",
    compareVersions: null,
    loading: false,
    lastGeneratedIds: [],
    generatingImageIds: new Set(),
    imageErrors: new Map(),
    mobileOpen: false,
    error: ""
  };
  const generatedImageUrls = new Map();

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const icon = (name, extra = "") => `<svg class="icon ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.spark}</svg>`;
  const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const campaignFor = id => (state.data?.campaigns || []).find(campaign => campaign.id === id);
  const userFor = id => LOGIN_USERS.find(item => item.id === id) || { name: "Equipe", roleName: "Equipe" };
  const roleLabel = role => ({ creator: "Criador", reviewer: "Revisor", admin: "Administrador" }[role] || "Equipe");
  const initials = name => String(name || "MV").split(/\s+/).slice(0, 2).map(part => part.charAt(0).toUpperCase()).join("");
  const money = value => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(Number(value || 0));
  const compactMoney = value => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", notation: "compact", maximumFractionDigits: 1 }).format(Number(value || 0));
  const integer = value => new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(Number(value || 0));
  const percent = value => `${Number(value || 0).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 2 })}%`;
  const ratio = value => `${Number(value || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}x`;
  const imageFormatLabel = value => ({ "4:3": "Horizontal · 4:3", "1:1": "Quadrado · 1:1", "4:5": "Vertical feed · 4:5", "9:16": "Stories/Reels · 9:16" }[value] || "Horizontal · 4:3");
  const imageFormatClass = value => ({ "1:1": "ratio-square", "4:5": "ratio-feed", "9:16": "ratio-story" }[value] || "");
  const shortDate = value => {
    if (!value) return "";
    const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
    return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" }).format(date).replace(" de ", " ");
  };
  const dateTime = value => {
    if (!value) return "";
    const date = new Date(String(value).includes("T") ? value : `${String(value).replace(" ", "T")}Z`);
    return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(date);
  };
  const statusLabel = value => ({ draft: "Rascunho", review: "Em revisão", approved: "Aprovado", discarded: "Descartado" }[value] || value);
  const statusClass = value => `status-${value || "draft"}`;
  const statusPill = value => `<span class="status-pill ${statusClass(value)}">${esc(statusLabel(value))}</span>`;
  const scene = (index, extra = "") => `<div class="scene scene--${Math.max(0, Math.min(5, Number(index || 0)))} ${extra}" aria-hidden="true"></div>`;
  const campaignScene = campaign => scene(campaign?.image_index || 0);
  const campaignName = campaign => campaign?.name || "Campanha sem vínculo";
  const campaignBrand = campaign => campaign?.brand || "Marca";

  async function api(path, options = {}) {
    const headers = { "content-type": "application/json", ...(options.headers || {}) };
    if (state.token && options.auth !== false) headers.authorization = `Bearer ${state.token}`;
    const request = { method: options.method || "GET", headers };
    if (options.body !== undefined) request.body = JSON.stringify(options.body);
    let response;
    try {
      response = await fetch(`${API_BASE}${path}`, request);
    } catch {
      const error = new Error("O serviço do estúdio está indisponível. Sua senha não foi verificada.");
      error.code = "api_unreachable";
      throw error;
    }
    let payload;
    try { payload = await response.json(); } catch { payload = {}; }
    if (!response.ok || payload.ok === false) {
      const error = new Error(payload.message || "Não foi possível concluir esta ação.");
      error.status = response.status;
      error.code = payload.error;
      error.payload = payload;
      throw error;
    }
    return payload;
  }

  async function apiImage(path) {
    let response;
    try {
      response = await fetch(`${API_BASE}${path}`, { headers: { authorization: `Bearer ${state.token}` } });
    } catch {
      const error = new Error("O serviço de imagens está indisponível. Tente novamente.");
      error.code = "api_unreachable";
      throw error;
    }
    if (!response.ok) {
      let payload = {};
      try { payload = await response.json(); } catch {}
      const error = new Error(payload.message || "Não foi possível carregar a imagem.");
      error.status = response.status;
      error.code = payload.error;
      error.payload = payload;
      throw error;
    }
    return response.blob();
  }

  async function loadGeneratedImages() {
    const images = $$("img[data-generated-image]");
    await Promise.all(images.map(async image => {
      const id = image.dataset.generatedImage;
      const version = image.dataset.imageVersion;
      const key = `${id}:${version}`;
      if (generatedImageUrls.has(key)) {
        image.src = generatedImageUrls.get(key);
        return;
      }
      try {
        const blob = await apiImage(`/api/creatives/${encodeURIComponent(id)}/image`);
        if (state.token === "") return;
        const objectUrl = URL.createObjectURL(blob);
        generatedImageUrls.set(key, objectUrl);
        if (image.isConnected) image.src = objectUrl;
        else { URL.revokeObjectURL(objectUrl); generatedImageUrls.delete(key); }
      } catch {
        if (image.isConnected) {
          image.closest(".creative-art")?.classList.add("is-unavailable");
          const status = image.closest(".creative-art")?.querySelector(".creative-art-status");
          if (status) status.textContent = "Imagem indisponível";
        }
      }
    }));
  }

  function showToast(message, type = "ok") {
    const root = $("#toast-root");
    if (!root) return;
    root.innerHTML = `<div class="toast ${type === "error" ? "is-error" : ""}" role="status">${icon(type === "error" ? "warning" : "check")}<span>${esc(message)}</span><button type="button" aria-label="Fechar aviso" data-action="close-toast">${icon("close")}</button></div>`;
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => { root.innerHTML = ""; }, 5200);
  }

  function renderLogin() {
    const selected = LOGIN_USERS.find(user => user.id === state.loginRole) || LOGIN_USERS[0];
    $("#app").innerHTML = `
      <div class="login-page">
        <div class="login-frame">
          <section class="login-art" aria-label="Mesa de criação de campanhas">
            <div class="login-art-top"><span>UM ESTÚDIO PARA IDEIAS EM MOVIMENTO</span><b>MOTE / 02</b></div>
            <div class="login-art-message">
              <h1>Do primeiro mote<br />à versão <em>que fica.</em></h1>
              <p>Campanhas com intenção, espaço para experimentar e revisão feita por pessoas.</p>
            </div>
            <figure class="login-art-board">
              <img class="login-art-image" src="./media/login-studio.webp" alt="Mesa de criação com referências de fotografia, cores e campanha" />
              <figcaption><span class="login-art-index">MV</span><span><b>IDEIA EM PROCESSO</b><small>Direção visual · variações · escolha humana</small></span></figcaption>
            </figure>
            <div class="login-art-note"><span>CRIAR</span><i></i><span>COMPARAR</span><i></i><span>ESCOLHER</span></div>
          </section>
          <section class="login-side">
            <header class="login-side-top">
              <a class="login-brand-link" href="./" aria-label="Voltar à página inicial do Motevolta"><img class="login-logo" src="./media/motevolta-logo.png" alt="Motevolta" width="660" height="220" /></a>
              <span>ESPAÇO DA EQUIPE</span>
            </header>
            <div class="login-box">
              <span class="eyebrow">PORTA DE ENTRADA</span>
              <h2>Seu lugar na criação.</h2>
              <p>Escolha um perfil para continuar no estúdio.</p>
              <form data-form="login">
                <div class="login-roles" aria-label="Perfis de acesso">
                  ${LOGIN_USERS.map(user => `<button type="button" class="login-role ${state.loginRole === user.id ? "is-selected" : ""}" data-action="select-login" data-user="${user.id}" aria-pressed="${state.loginRole === user.id}"><span class="role-top"><span>${esc(user.role === "admin" ? "Admin" : user.roleName)}</span>${icon(user.role === "admin" ? "settings" : user.role === "reviewer" ? "review" : "spark")}</span><strong>${esc(user.name.split(" ")[0])}</strong><small>${esc(user.caption)}</small></button>`).join("")}
                </div>
                <input type="hidden" name="user_id" value="${selected.id}" />
                <div class="field"><label for="login-email">Perfil selecionado</label><input id="login-email" value="${esc(selected.name)} · ${esc(selected.roleName)}" readonly /></div>
                <div class="field"><label for="login-password">Senha</label><input id="login-password" type="password" name="password" autocomplete="current-password" required /></div>
                <button class="button button-primary login-submit" type="submit">Entrar como ${esc(selected.roleName.toLowerCase())} ${icon("check")}</button>
                <div class="login-error" role="alert">${state.error ? `${icon("warning")}<span>${esc(state.error)}</span>` : ""}</div>
              </form>
            </div>
            <footer class="login-footer"><small>Sem publicação externa · Desenvolvido por LMX Soluções Digitais/Segundo Almeida</small></footer>
          </section>
        </div>
      </div>`;
  }

  function navItems() {
    return NAV.filter(item => !item.admin || state.user?.role === "admin");
  }

  function renderShell() {
    const user = state.user || LOGIN_USERS[0];
    const pending = state.data?.stats?.inReview || 0;
    const nav = navItems();
    let previousCaption = "";
    const navHtml = nav.map(item => {
      const caption = item.caption && item.caption !== previousCaption ? `<div class="side-caption">${esc(item.caption)}</div>` : "";
      if (item.caption) previousCaption = item.caption;
      const badge = item.id === "review" && pending ? `<span class="nav-count">${pending}</span>` : "";
      return `${caption}<button type="button" class="nav-item ${state.page === item.id ? "is-active" : ""}" aria-current="${state.page === item.id ? "page" : "false"}" data-action="navigate" data-page="${item.id}">${icon(item.icon, "nav-icon")}<span>${esc(item.label)}</span>${badge}</button>`;
    }).join("");
    const usage = state.data?.usage || { used: 0, limit: 8 };
    const imageUsage = usage.images || { used: 0, limit: 24 };
    const usagePct = Math.min(100, usage.limit ? usage.used / usage.limit * 100 : 0);
    return `
      <div class="app-shell">
        <div class="mobile-overlay ${state.mobileOpen ? "is-open" : ""}" aria-hidden="true" data-action="close-mobile"></div>
        <aside class="sidebar ${state.mobileOpen ? "is-open" : ""}" id="sidebar">
          <div class="brand-lockup"><div class="brand-lockup-head"><img class="brand-image" src="./media/motevolta-logo.png" alt="Motevolta" width="660" height="220" /><button class="sidebar-close-button" type="button" aria-label="Fechar menu" data-action="close-mobile">${icon("close")}</button></div></div>
          <nav class="side-nav" aria-label="Navegação principal">${navHtml}</nav>
          <div class="sidebar-spacer"></div>
          <div class="quota-compact"><div class="quota-head"><span>Rotas de texto</span><span class="quota-value">${usage.used}/${usage.limit}</span></div><div class="quota-track"><span style="width:${usagePct}%"></span></div><div class="quota-image-count">Imagens ${imageUsage.used}/${imageUsage.limit}</div><p>Limites diários aplicados no servidor.</p></div>
          <p class="sidebar-note"><b>Demonstração</b><br />Dados de campanha e resultados são fictícios. Valide todo material antes do uso real.</p>
          <div class="side-user"><span class="avatar">${esc(initials(user.name))}</span><div class="side-user-meta"><strong>${esc(user.name)}</strong><span>${esc(roleLabel(user.role))}</span></div><button class="icon-button" type="button" title="Sair" aria-label="Sair" data-action="logout">${icon("logout")}</button></div>
        </aside>
        <main class="main" id="main-content">
          <header class="topbar">
            <div class="topbar-mobile"><button class="mobile-menu-button" type="button" aria-label="Abrir menu" aria-controls="sidebar" aria-expanded="false" data-action="toggle-mobile">${icon("menu")}</button><div class="mobile-brand"><img src="./media/motevolta-logo.png" alt="Motevolta" width="660" height="220" /></div></div>
            <div class="breadcrumb"><span>Estúdio</span>${icon("arrowRight")}<strong>${esc(nav.find(item => item.id === state.page)?.label || "Visão geral")}</strong></div>
            <div class="topbar-spacer"></div>
            <span class="topbar-pill"><span class="dot"></span>Modo de demonstração</span>
            <button class="topbar-user" type="button" data-action="switch-profile" title="Trocar perfil"><span class="avatar">${esc(initials(user.name))}</span><span>${esc(user.name.split(" ")[0])}</span>${icon("chevron")}</button>
          </header>
          <div class="content" id="page-content">${renderPage()}</div>
          ${pageFooter()}
        </main>
      </div>`;
  }

  function pageFooter() {
    return `<footer class="page-footer"><span>Todos os dados da demonstração são fictícios. Revise ofertas, regras e afirmações antes de usar materiais reais.</span><strong>Desenvolvido por LMX Soluções Digitais/Segundo Almeida</strong></footer>`;
  }

  function heading(kicker, title, description, actions = "") {
    return `<div class="page-heading"><div class="page-heading-copy"><span class="eyebrow">${esc(kicker)}</span><h1 tabindex="-1">${title}</h1><p>${description}</p></div>${actions ? `<div class="heading-actions">${actions}</div>` : ""}</div>`;
  }

  function statCard(label, value, foot, variant = "") {
    return `<article class="card stat-card ${variant}"><span class="stat-label">${label}</span><b class="stat-value">${value}</b><span class="stat-foot">${foot}</span></article>`;
  }

  function sectionHead(title, copy = "", action = "") {
    return `<div class="section-head"><div><h2>${title}</h2>${copy ? `<p>${copy}</p>` : ""}</div><span class="section-head-spacer"></span>${action}</div>`;
  }

  function campaignCard(campaign) {
    const results = (state.data.results || []).filter(result => result.campaign_id === campaign.id);
    const totalSpend = results.reduce((sum, result) => sum + Number(result.spend), 0);
    const totalRevenue = results.reduce((sum, result) => sum + Number(result.revenue), 0);
    const creatives = (state.data.creatives || []).filter(creative => creative.campaign_id === campaign.id).length;
    return `<article class="card campaign-card" data-searchable="${esc(`${campaign.name} ${campaign.brand} ${campaign.objective} ${campaign.audience}`)}" data-action="open-campaign" data-id="${esc(campaign.id)}" tabindex="0" role="button" aria-label="Abrir campanha ${esc(campaign.name)}">
      <div class="campaign-cover">${campaignScene(campaign)}<div class="cover-shade"></div><div class="cover-top"><span class="channel-chip">${esc(campaign.channel)}</span><span class="cover-status">${esc(campaign.status === "active" ? "Ativa" : campaign.status === "paused" ? "Pausada" : "Concluída")}</span></div><span class="cover-brand">${esc(campaign.brand)}</span></div>
      <div class="campaign-body"><div class="campaign-title-line"><h3>${esc(campaign.name)}</h3><span class="status-dot" aria-label="Campanha ativa"></span></div><p class="campaign-objective">${esc(campaign.objective)}</p><div class="campaign-micro"><span>Investimento<strong>${compactMoney(totalSpend)}</strong></span><span>Retorno<strong>${compactMoney(totalRevenue)}</strong></span><span>Materiais<strong>${integer(creatives)}</strong></span></div></div>
    </article>`;
  }

  function creativeCard(creative, compact = false) {
    const campaign = campaignFor(creative.campaign_id);
    const tone = compact ? "" : `<div class="creative-fields"><div class="creative-field"><b>Abertura</b><span>${esc(creative.opening)}</span></div><div class="creative-field"><b>Chamada para ação</b><span>${esc(creative.cta)}</span></div><div class="creative-field"><b>Direção visual</b><span>${esc(creative.visual_brief)}</span></div></div>`;
    return `<article class="card creative-card searchable-card" data-searchable="${esc(`${creative.concept} ${creative.headline} ${creative.campaign_name} ${creative.brand}`)}">
      <div class="creative-top"><div class="creative-thumb">${campaignScene(campaign)}</div><div class="creative-top-meta"><strong>${esc(campaignBrand(campaign))}</strong><span>${esc(campaignName(campaign))} · v${integer(creative.current_version)}</span></div>${statusPill(creative.status)}</div>
      ${creativeImageBlock(creative, compact)}
      <div class="creative-content"><span class="generated-badge"><span class="spark">✳</span>${esc(creative.concept)}</span><h3>${esc(creative.headline)}</h3><p>${esc(creative.body)}</p>${tone}</div>
      <div class="creative-actions"><button class="button button-outline button-small" type="button" data-action="view-creative" data-id="${esc(creative.id)}">${icon("eye")}Ver material</button><button class="button button-soft button-small" type="button" data-action="compare-creative" data-id="${esc(creative.id)}">${icon("compare")}Comparar</button>${creative.status === "draft" && ["creator", "admin"].includes(state.user.role) ? `<button class="button button-primary button-small" type="button" data-action="submit-review" data-id="${esc(creative.id)}">Enviar para revisão</button>` : ""}</div>
    </article>`;
  }

  function creativeImageBlock(creative, compact = false) {
    if (compact && !creative.generated_image_id) return "";
    const imageFormat = imageFormatLabel(creative.image_ratio);
    const imageClass = imageFormatClass(creative.image_ratio);
    if (creative.generated_image_id) {
      return `<figure class="creative-art ${imageClass}"><img data-generated-image="${esc(creative.id)}" data-image-version="${integer(creative.current_version)}" alt="Imagem criada com IA para ${esc(creative.headline)}" loading="lazy" /><figcaption class="creative-art-status">Imagem gerada para esta versão · ${esc(imageFormat)}</figcaption></figure>`;
    }
    if (compact) return "";
    if (state.generatingImageIds.has(creative.id)) {
      return `<div class="creative-art creative-art-placeholder is-generating"><span class="creative-art-icon">${icon("image")}</span><strong>Preparando imagem da rota</strong><span>Formato escolhido: ${esc(imageFormat)}.</span></div>`;
    }
    const canCreate = ["creator", "admin"].includes(state.user.role) && creative.status === "draft";
    if (canCreate) {
      const usage = state.data?.usage?.images || { used: 0, limit: 24 };
      const blocked = usage.used >= usage.limit;
      const imageError = state.imageErrors.get(creative.id);
      return `<div class="creative-art creative-art-placeholder ${imageError ? "has-image-error" : ""}"><span class="creative-art-icon">${icon("image")}</span><strong>${imageError ? "A imagem precisa ser criada novamente" : "Imagem da rota"}</strong><span>${imageError ? esc(imageError) : `Formato: ${imageFormat}. A fotografia será criada a partir do briefing visual.`}</span><button class="button button-soft button-small" type="button" data-action="generate-image" data-id="${esc(creative.id)}" ${blocked ? "disabled" : ""}>${icon("spark")}${blocked ? "Cota diária de imagens atingida" : "Gerar imagem"}</button></div>`;
    }
    return `<div class="creative-art creative-art-placeholder"><span class="creative-art-icon">${icon("image")}</span><strong>Imagem ainda não gerada</strong><span>A equipe criadora pode gerar a imagem a partir do briefing visual.</span></div>`;
  }

  function emptyState(title, copy, iconName = "spark") {
    return `<div class="empty-state"><div class="empty-state-inner"><div class="empty-mark">${icon(iconName)}</div><h3>${esc(title)}</h3><p>${esc(copy)}</p></div></div>`;
  }

  function rankRow(item, max) {
    const width = Math.max(6, item.roas / max * 100);
    return `<div class="rank-row"><div><div class="rank-meta"><strong>${esc(item.title)}</strong><span>${esc(item.campaign_name || item.brand)}</span></div><div class="rank-bar"><span style="width:${width}%"></span></div></div><div class="rank-roas">${ratio(item.roas)}<small>${percent(item.ctr)} CTR</small></div></div>`;
  }

  function renderHome() {
    const { stats, campaigns, results, creatives, learnings, reviewEvents } = state.data;
    const top = [...results].sort((a, b) => b.roas - a.roas).slice(0, 4);
    const maxRoas = Math.max(...top.map(item => item.roas), 1);
    const approved = creatives.filter(item => item.status === "approved").slice(0, 3);
    const pending = creatives.filter(item => item.status === "review").slice(0, 3);
    const latestLearning = learnings[0];
    return `
      <section class="hero-board"><div class="hero-copy"><span class="eyebrow">Campanha boa começa com contexto.</span><h1>Ideias que voltam com mais força.</h1><p>Organize o briefing, abra novas rotas com IA e deixe a decisão final com quem conhece a marca.</p><div class="hero-actions"><button class="button button-lemon" type="button" data-action="navigate" data-page="studio">${icon("spark")}Abrir o estúdio</button><button class="button button-outline" type="button" data-action="navigate" data-page="campaigns">Ver campanhas</button></div></div><div class="hero-visual">${scene(0, "scene--mosaic")}<span class="hero-loop"></span></div></section>
      <div class="stat-grid">
        ${statCard("Campanhas em movimento", integer(stats.activeCampaigns), `${integer(stats.campaignCount)} no acervo`, "")}
        ${statCard("Materiais aprovados", integer(stats.approved), "Decisão sempre humana", "stat-pink")}
        ${statCard("Aguardando revisão", integer(stats.inReview), "Na fila de quem revisa", "stat-lemon")}
        ${statCard("Retorno informado", ratio(stats.roas), `${money(stats.totalRevenue)} em receita demonstrativa`, "")}
      </div>
      <section class="section"><div class="overview-grid">
        <article class="card performance-card"><div class="performance-top"><div><strong>Sinais que merecem outra olhada</strong><p>Resultados informados manualmente · exemplos fictícios</p></div><div class="performance-number"><b>${percent(stats.ctr)}</b><span>CTR média</span></div></div><div class="rank-list">${top.map(item => rankRow(item, maxRoas)).join("") || `<p class="empty-inline">Ainda não há resultados informados.</p>`}</div><button class="quiet-link" type="button" data-action="navigate" data-page="results">Explorar resultados</button></article>
        <article class="card insight-card"><span class="insight-kicker">${icon("spark")}Aprendizado em destaque</span><h3>${esc(latestLearning?.title || "Todo teste deixa uma pista")}</h3><p>${esc(latestLearning?.insight || "Registre o que mudou e transforme observações em memória de campanha.")}</p><button class="quiet-link" type="button" data-action="navigate" data-page="library">Abrir aprendizados</button></article>
      </div></section>
      <section class="section">${sectionHead("Campanhas em pauta", "Cada campanha com seu próprio contexto.", `<button class="button button-outline button-small" type="button" data-action="navigate" data-page="campaigns">Ver acervo</button>`)}<div class="campaign-grid">${campaigns.slice(0, 3).map(campaignCard).join("")}</div></section>
      <section class="section">${sectionHead("Materiais aprovados", "Peças que passaram pelo olhar de uma pessoa.", `<button class="quiet-link" type="button" data-action="navigate" data-page="library">Ver biblioteca</button>`)}<div class="creative-grid">${approved.map(item => creativeCard(item, true)).join("") || `<p class="empty-inline">Nenhum material aprovado ainda.</p>`}</div></section>
      <section class="section"><div class="overview-grid"><article class="card card-pad"><div class="section-head"><div><h2>Movimento de revisão</h2><p>Últimas decisões e envios do time</p></div><span class="section-head-spacer"></span><button class="quiet-link" type="button" data-action="navigate" data-page="review">Abrir fila</button></div><div class="activity-list">${reviewEvents.slice(0, 4).map(event => `<div class="activity-item"><span class="activity-marker"></span><div class="activity-copy"><p><b>${esc(event.actor_name)}</b> ${esc(event.to_status === "review" ? "enviou para revisão" : event.to_status === "approved" ? "aprovou" : event.to_status === "discarded" ? "devolveu com observação" : "reabriu")} “${esc(event.concept)}”</p><small>${esc(dateTime(event.created_at))} · ${esc(event.campaign_name)}</small></div>${statusPill(event.to_status)}</div>`).join("") || `<p class="empty-inline">O histórico de revisão aparecerá aqui.</p>`}</div></article><article class="card card-pad"><div class="section-head"><div><h2>Próximo movimento</h2><p>Continue de onde a equipe parou.</p></div></div><div class="activity-list">${pending.map(item => `<div class="activity-item"><span class="activity-marker"></span><div class="activity-copy"><p><b>${esc(item.concept)}</b> aguarda revisão.</p><small>${esc(item.campaign_name)} · ${esc(dateTime(item.updated_at))}</small></div></div>`).join("") || `<p class="empty-inline">Fila limpa por enquanto.</p>`}</div><button class="button button-soft button-small" style="margin-top:14px" type="button" data-action="navigate" data-page="review">Ver pendências</button></article></div></section>
      <div class="section demo-disclaimer">${icon("info")}<span><b>Dados de demonstração:</b> marcas, campanhas, resultados e aprendizados são fictícios. Revise toda informação e valide oferta, condições e afirmações antes de qualquer uso real.</span></div>`;
  }

  function renderCampaigns() {
    const query = state.query.toLowerCase();
    const campaigns = state.data.campaigns.filter(item => `${item.name} ${item.brand} ${item.objective} ${item.audience}`.toLowerCase().includes(query));
    const actions = ["creator", "admin"].includes(state.user.role) ? `<button class="button button-primary" type="button" data-action="new-campaign">${icon("plus")}Nova campanha</button>` : "";
    return `${heading("ORGANIZE O CONTEXTO", "Campanhas", "Objetivo, público, oferta, canal e tom reunidos antes de qualquer texto.", actions)}
      <div class="toolbar"><label class="search-box">${icon("search")}<input type="search" placeholder="Buscar campanha, marca ou objetivo" value="${esc(state.query)}" data-search="campaigns" /></label><div class="toolbar-spacer"></div><span class="topbar-pill">${integer(campaigns.length)} campanhas</span></div>
      <div class="campaign-grid">${campaigns.map(campaignCard).join("") || `<p class="empty-inline">Nenhuma campanha corresponde a essa busca.</p>`}</div>
      <div class="section demo-disclaimer">${icon("info")}<span>Os exemplos pré-carregados são fictícios. Campanhas novas são registradas pela equipe e não são publicadas em canais externos.</span></div>`;
  }

  function renderStudio() {
    const usage = state.data.usage;
    const selectedCampaign = state.selectedCampaign || $("#studio-campaign")?.value || state.data.campaigns[0]?.id;
    const campaign = campaignFor(selectedCampaign);
    const selectedImageRatio = state.selectedImageRatio || "4:3";
    const usagePct = usage.limit ? usage.used / usage.limit * 100 : 0;
    const canCreate = ["creator", "admin"].includes(state.user.role);
    const creationPanel = canCreate ? `<form class="card brief-card" data-form="generate"><span class="eyebrow">Brief de criação</span><h2>O que precisa sair do lugar?</h2><p>A geração usa o briefing salvo. A direção extra orienta a rota sem substituir os dados da campanha.</p>
          <div class="field field-dark"><label for="studio-campaign">Campanha</label><div class="field-select-wrap"><select name="campaign_id" id="studio-campaign" required>${state.data.campaigns.map(item => `<option value="${esc(item.id)}" ${item.id === selectedCampaign ? "selected" : ""}>${esc(item.brand)} · ${esc(item.name)}</option>`).join("")}</select></div></div>
          <div class="brief-summary"><strong><span id="studio-summary-brand">${esc(campaign?.brand || "")}</span><span>${esc(campaign?.channel || "")}</span></strong><p id="studio-summary-text">${esc(campaign ? `${campaign.objective} Público: ${campaign.audience}` : "Escolha uma campanha para carregar o briefing.")}</p></div>
          <div class="field field-dark"><label for="studio-image-ratio">Formato das três imagens</label><div class="field-select-wrap"><select id="studio-image-ratio" name="image_ratio" aria-describedby="studio-image-ratio-help"><option value="4:3" ${selectedImageRatio === "4:3" ? "selected" : ""}>Horizontal · 4:3</option><option value="1:1" ${selectedImageRatio === "1:1" ? "selected" : ""}>Quadrado · 1:1</option><option value="4:5" ${selectedImageRatio === "4:5" ? "selected" : ""}>Vertical feed · 4:5</option><option value="9:16" ${selectedImageRatio === "9:16" ? "selected" : ""}>Stories/Reels · 9:16</option></select></div><small id="studio-image-ratio-help" class="field-hint">A mesma proporção será aplicada às imagens das três rotas.</small></div>
          <div class="field field-dark"><label for="studio-direction">Direção complementar <small>(opcional)</small></label><textarea id="studio-direction" name="direction" maxlength="500" placeholder="Ex.: explorar uma cena de rotina; evitar linguagem promocional"></textarea></div>
          <div class="field field-dark"><label>Rotas por geração</label><input value="3 rotas · imagens no formato escolhido" readonly /></div>
          <button class="button button-lemon" type="submit" ${usage.used >= usage.limit ? "disabled" : ""}>${icon("spark")}${usage.used >= usage.limit ? "Cota diária atingida" : "Gerar três rotas"}</button>
          <p class="model-note">${integer(usage.used)} de ${integer(usage.limit)} gerações de texto hoje · ${integer(usage.images?.used || 0)} de ${integer(usage.images?.limit || 24)} imagens · limites no servidor · modelo ${esc(usage.model)}</p>
        </form>` : `<section class="card brief-card creation-restricted"><span class="eyebrow">Acesso de leitura</span><h2>Criação reservada à equipe criadora.</h2><p>Este perfil pode acompanhar materiais e revisões. Para gerar ou editar peças, entre com um perfil de criador ou administradora.</p><div class="creator-callout">${icon("info")}O servidor também bloqueia gerações para este perfil.</div></section>`;
    return `${heading("DA IDEIA À VERSÃO", "Criar materiais", "Uma campanha por vez. Três rotas diferentes, cada uma com texto, imagem e critério para revisão.")}
      <div class="ai-studio-grid">
        ${creationPanel}
        ${renderStudioResults(selectedCampaign)}
      </div>
      <div class="section creator-callout">${icon("info")}<span>O sistema cria três rotas de texto e tenta gerar uma imagem para cada uma. Confira produto, embalagem e detalhes da imagem; tudo começa como rascunho e depende de revisão humana antes de qualquer uso real.</span></div>`;
  }

  function renderStudioResults(selectedCampaign) {
    const campaignCreatives = state.data.creatives.filter(item => item.campaign_id === selectedCampaign);
    const drafts = campaignCreatives.filter(item => state.lastGeneratedIds.includes(item.id));
    const suggestions = drafts.length ? drafts : campaignCreatives.filter(item => item.status === "draft").slice(0, 3);
    return `<div class="studio-results" id="studio-results"><div class="studio-results-head"><h2>${drafts.length ? "Suas novas rotas" : "Rascunhos desta campanha"}</h2><span>${drafts.length ? "GERAÇÃO MAIS RECENTE" : `${suggestions.length} materiais`}</span></div>
      ${suggestions.length ? `<div class="creative-grid" style="grid-template-columns:1fr">${suggestions.map(item => creativeCard(item)).join("")}</div>` : emptyState("Esta campanha ainda não tem rascunhos", "Gere três rotas para criar materiais vinculados a esta campanha e no formato escolhido.", "spark")}
    </div>`;
  }

  function renderReview() {
    const queue = state.data.creatives.filter(item => item.status === "review");
    const canReview = ["reviewer", "admin"].includes(state.user.role);
    const card = item => {
      const campaign = campaignFor(item.campaign_id);
      return `<article class="card review-card"><div class="review-card-top"><div class="creative-thumb">${campaignScene(campaign)}</div><div style="flex:1;min-width:0"><span class="generated-badge">${esc(campaignBrand(campaign))} · v${integer(item.current_version)}</span><h3>${esc(item.concept)}</h3><p>${esc(campaignName(campaign))} · enviado por ${esc(item.author_name || userFor(item.created_by).name)}</p></div>${statusPill(item.status)}</div>${creativeImageBlock(item, true)}<div class="review-excerpt"><strong>${esc(item.headline)}</strong><p>${esc(item.body)}</p></div><div class="review-meta"><span>Abertura: ${esc(item.opening)}</span><span>CTA: ${esc(item.cta)}</span></div>${item.visual_brief ? `<div class="creative-field"><b>Briefing visual</b><span>${esc(item.visual_brief)}</span></div>` : ""}${canReview ? `<div class="review-actions"><button class="button button-primary button-small" type="button" data-action="review-decision" data-id="${esc(item.id)}" data-choice="approved">${icon("check")}Aprovar versão ${integer(item.current_version)}</button><button class="button button-outline button-small" type="button" data-action="review-decision" data-id="${esc(item.id)}" data-choice="discarded">Pedir ajuste</button><button class="button button-soft button-small" type="button" data-action="view-creative" data-id="${esc(item.id)}">Abrir material</button></div>` : `<div class="review-actions"><span class="creator-callout">${icon("info")}Este perfil acompanha a fila, mas só revisor e administrador podem aprovar.</span><button class="button button-soft button-small" type="button" data-action="view-creative" data-id="${esc(item.id)}">Abrir material</button></div>`}</article>`;
    };
    const actions = canReview ? `<span class="topbar-pill">${integer(queue.length)} aguardando decisão</span>` : `<span class="topbar-pill">Leitura de fila</span>`;
    return `${heading("OLHAR HUMANO", "Revisão", "A aprovação é uma decisão da equipe. A IA nunca muda o estado de um material.", actions)}
      <div class="review-layout"><div class="review-stack">${queue.map(card).join("") || emptyState("Fila sem pendências", "Materiais enviados para revisão aparecem aqui. Um rascunho não pode ser aprovado antes de passar por esta etapa.", "review")}</div>
      <aside class="card review-side"><span class="eyebrow">Ritual de aprovação</span><h3>Antes de dizer sim.</h3><p>Use os critérios como conversa entre equipe e briefing. A decisão final continua com uma pessoa.</p><ul><li>${icon("check")}A oferta e suas condições estão corretas?</li><li>${icon("check")}O texto faz sentido para o público e canal?</li><li>${icon("check")}As afirmações estão apoiadas no briefing?</li><li>${icon("check")}O direcionamento visual é viável e respeitoso?</li></ul><div class="divider"></div><span class="approval-stamp">${icon("user")}Aprovação humana obrigatória</span></aside></div>
      <div class="section"><div class="card card-pad"><div class="section-head"><div><h2>Histórico de revisão</h2><p>Registro dos envios, aprovações e ajustes.</p></div></div><div class="activity-list">${state.data.reviewEvents.slice(0, 8).map(event => `<div class="activity-item"><span class="activity-marker"></span><div class="activity-copy"><p><b>${esc(event.actor_name)}</b> ${esc(event.to_status === "review" ? "enviou para revisão" : event.to_status === "approved" ? "aprovou" : event.to_status === "discarded" ? "pediu ajuste" : "reabriu")} “${esc(event.concept)}”</p><small>${esc(dateTime(event.created_at))} · ${esc(event.campaign_name)}${event.comment ? ` · ${esc(event.comment)}` : ""}</small></div>${statusPill(event.to_status)}</div>`).join("") || `<p class="empty-inline">Nenhum movimento registrado.</p>`}</div></div></div>`;
  }

  function renderLibrary() {
    const query = state.query.toLowerCase();
    const tab = state.libraryTab;
    const actions = state.user.role !== "reviewer" ? `<button class="button button-primary" type="button" data-action="${tab === "creatives" ? "manual-creative" : "new-learning"}">${icon("plus")}${tab === "creatives" ? "Peça manual" : "Registrar aprendizado"}</button>` : "";
    const creatives = state.data.creatives.filter(item => `${item.concept} ${item.headline} ${item.campaign_name} ${item.brand}`.toLowerCase().includes(query));
    const learnings = state.data.learnings.filter(item => `${item.title} ${item.insight} ${item.campaign_name || ""} ${item.brand || ""}`.toLowerCase().includes(query));
    return `${heading("MEMÓRIA DE CAMPANHA", "Biblioteca", "Criativos, versões e aprendizados reunidos para consulta e comparação.", actions)}
      <div class="toolbar"><div class="library-tabs" role="tablist" aria-label="Tipo de acervo"><button class="library-tab ${tab === "creatives" ? "is-active" : ""}" role="tab" aria-selected="${tab === "creatives"}" data-action="library-tab" data-tab="creatives">Materiais</button><button class="library-tab ${tab === "learnings" ? "is-active" : ""}" role="tab" aria-selected="${tab === "learnings"}" data-action="library-tab" data-tab="learnings">Aprendizados</button></div><label class="search-box">${icon("search")}<input type="search" placeholder="Buscar no acervo" value="${esc(state.query)}" data-search="library" /></label><div class="toolbar-spacer"></div><span class="topbar-pill">${tab === "creatives" ? `${integer(creatives.length)} materiais` : `${integer(learnings.length)} aprendizados`}</span></div>
      ${tab === "creatives" ? `<div class="creative-grid">${creatives.map(item => creativeCard(item)).join("") || `<p class="empty-inline">Nenhum material encontrado.</p>`}</div>` : `<div class="learning-grid">${learnings.map(item => `<article class="card learning-card searchable-card" data-searchable="${esc(`${item.title} ${item.insight} ${item.campaign_name || ""} ${item.brand || ""}`)}"><span class="learning-kicker">${esc(item.brand || "Estúdio")}${item.campaign_name ? ` · ${esc(item.campaign_name)}` : ""}</span><h3>${esc(item.title)}</h3><p>${esc(item.insight)}</p>${item.evidence ? `<div class="learning-evidence">${esc(item.evidence)}</div>` : ""}<small class="mono" style="display:block;margin-top:11px;color:var(--muted)">${esc(dateTime(item.created_at))}</small></article>`).join("") || `<p class="empty-inline">Nenhum aprendizado encontrado.</p>`}</div>`}
      <div class="section demo-disclaimer">${icon("info")}<span>Aprendizados de exemplo e resultados pré-carregados são fictícios. Interprete qualquer relação de desempenho com validação humana e contexto de cada campanha.</span></div>`;
  }

  function aggregateResults() {
    return state.data.campaigns.map(campaign => {
      const rows = state.data.results.filter(result => result.campaign_id === campaign.id);
      const total = rows.reduce((acc, row) => ({ spend: acc.spend + row.spend, impressions: acc.impressions + row.impressions, clicks: acc.clicks + row.clicks, conversions: acc.conversions + row.conversions, revenue: acc.revenue + row.revenue }), { spend: 0, impressions: 0, clicks: 0, conversions: 0, revenue: 0 });
      return { campaign, ...total, ctr: total.impressions ? total.clicks / total.impressions * 100 : 0, roas: total.spend ? total.revenue / total.spend : 0 };
    }).filter(item => item.spend || item.impressions).sort((a,b) => b.roas - a.roas);
  }

  function renderResults() {
    const { stats } = state.data;
    const grouped = aggregateResults();
    const maxRevenue = Math.max(...grouped.map(item => item.revenue), 1);
    const latest = [...state.data.results].sort((a,b) => String(b.period_end).localeCompare(String(a.period_end))).slice(0, 6);
    const actions = state.user.role !== "reviewer" ? `<button class="button button-primary" type="button" data-action="new-result">${icon("plus")}Registrar resultado</button>` : "";
    return `${heading("LEITURA DE SINAIS", "Resultados", "Dados entram manualmente. O estúdio organiza os sinais; a interpretação continua contextual.", actions)}
      <div class="results-hero">${[
        ["Investimento registrado", money(stats.totalSpend)], ["Receita atribuída", money(stats.totalRevenue)], ["Conversões informadas", integer(stats.totalConversions)], ["ROAS combinado", ratio(stats.roas)]
      ].map((item,index) => `<article class="card result-stat ${index === 3 ? "stat-lemon" : ""}"><span>${item[0]}</span><b>${item[1]}</b></article>`).join("")}</div>
      <div class="result-layout"><article class="card chart-card"><div class="chart-header"><div><h2>Investimento e receita</h2><p>Agregado por campanha · valores informados</p></div><div class="chart-legend"><span><i class="legend-swatch"></i>Receita</span><span><i class="legend-swatch alt"></i>Investimento</span></div></div><div class="bar-chart" role="img" aria-label="Comparação visual de receita e investimento por campanha">${grouped.map(item => `<div class="bar-pair"><div class="bar alt" style="height:${Math.max(4,item.spend/maxRevenue*100)}%" title="Investimento ${money(item.spend)}"></div><div class="bar" style="height:${Math.max(4,item.revenue/maxRevenue*100)}%" title="Receita ${money(item.revenue)}"></div><span class="bar-label">${esc(item.campaign.brand)}</span></div>`).join("")}</div><div class="section" style="margin-top:20px">${sectionHead("Campanhas com melhor retorno", "Ordenadas pelo ROAS demonstrativo.") }<div class="rank-list">${grouped.slice(0,4).map(item=>rankRow({title:item.campaign.brand,campaign_name:item.campaign.name,roas:item.roas,ctr:item.ctr},Math.max(...grouped.slice(0,4).map(x=>x.roas),1))).join("")}</div></div></article>
        <article class="card chart-card"><div class="chart-header"><div><h2>Últimos registros</h2><p>Janela mais recente de cada campanha.</p></div></div><div class="results-list" style="margin-top:15px">${latest.map(item=>`<div class="result-item"><div class="result-item-thumb">${scene(item.image_index)}</div><div class="result-item-body"><strong>${esc(item.title)}</strong><span>${esc(item.brand)} · ${esc(item.channel)} · ${shortDate(item.period_start)}–${shortDate(item.period_end)}</span><span class="mono">${item.source === "demo" ? "AMOSTRA FICTÍCIA" : "INFORMADO PELA EQUIPE"}</span></div><div class="result-item-value"><b>${ratio(item.roas)}</b><span>ROAS · ${percent(item.ctr)} CTR</span></div></div>`).join("")}</div></article></div>
      <div class="section demo-disclaimer">${icon("info")}<span>Os registros iniciais são fictícios e não representam resultados reais. Novos dados inseridos pela equipe ficam identificados como informados manualmente.</span></div>`;
  }

  function renderAdmin() {
    const usage = state.data.usage;
    const limit = Math.max(1, usage.limit || 8);
    const pct = Math.min(100, usage.used / limit * 100);
    return `${heading("CONTROLE DO ESTÚDIO", "Equipe e IA", "Acessos demonstrativos, limite diário e regras de operação em um só lugar.")}
      <div class="admin-grid"><section class="card usage-panel"><span class="eyebrow">Workers AI · ${esc(usage.model)}</span><h2>Cota demonstrativa</h2><p>O servidor bloqueia novas chamadas ao atingir o limite diário. O app não ativa plano pago, créditos pré-pagos ou cobrança automática.</p><div class="usage-meter"><b>${integer(usage.used)}</b><span>de ${integer(limit)} gerações hoje</span></div><div class="progress-track"><span style="width:${pct}%"></span></div><div class="usage-foot"><span>RENOVA À 00:00 UTC</span><span>${usage.blocked ? "LIMITE ALCANÇADO" : "BLOQUEIO NO SERVIDOR ATIVO"}</span></div><div class="quota-explainer"><b>Proteção em duas camadas:</b> limite de ${integer(limit)} chamadas por dia na aplicação e a alocação gratuita da Cloudflare. Se a Cloudflare negar uma chamada por cota ou capacidade, o estúdio interrompe e informa a equipe. Nenhum método de pagamento foi configurado pelo app.</div></section>
      <section class="card card-pad"><span class="eyebrow">Permissões demonstrativas</span><h2 style="margin:9px 0 5px;font-size:23px;letter-spacing:-.05em">Quem faz o quê</h2><p style="margin:0;color:var(--muted);font-size:13px;line-height:1.45">A autorização é conferida no Worker em cada ação sensível.</p><div class="section" style="margin-top:14px"><div class="team-grid" style="grid-template-columns:1fr">${(state.data.team || LOGIN_USERS.map(user=>({ ...user, active:1, email:`${user.id}@motevolta.demo` }))).map(member=>`<article class="card team-card"><span class="avatar">${esc(initials(member.name))}</span><div class="team-card-content"><strong>${esc(member.name)}</strong><p>${esc(member.email)}</p><span class="role-label">${esc(roleLabel(member.role))}${member.active ? " · ativo" : " · inativo"}</span></div></article>`).join("")}</div></div></section></div>
      <section class="section">${sectionHead("Regras de operação", "Limites claros para a demonstração.") }<div class="learning-grid"><article class="card learning-card"><span class="learning-kicker">01 · CHAMADAS</span><h3>Uma geração consome uma unidade.</h3><p>Cada chamada da IA retorna três rotas criativas. A cota é reservada no banco antes de chamar o modelo, inclusive em caso de falha, para evitar uso simultâneo acima do limite.</p></article><article class="card learning-card"><span class="learning-kicker">02 · REVISÃO</span><h3>IA não aprova material.</h3><p>O servidor só aceita aprovação e descarte no perfil revisor ou administrador. A versão enviada fica registrada no histórico antes da decisão.</p></article><article class="card learning-card"><span class="learning-kicker">03 · ESCOPO</span><h3>Nada é publicado daqui.</h3><p>Não conecta contas de anúncios ou redes e não agenda posts. O estúdio gera três rotas de texto e, depois de salvá-las, tenta criar uma imagem para cada uma no formato escolhido. Tudo fica como rascunho e depende de revisão humana antes do uso real.</p></article></div></section>
      <div class="section demo-disclaimer">${icon("info")}<span>A senha compartilhada é apenas para perfis fictícios de demonstração. Antes de uso real, substitua a autenticação de demonstração por usuários próprios, revise privacidade e valide todas as campanhas, ofertas e métricas.</span></div>`;
  }

  function renderPage() {
    if (!state.data) return `<div class="page-loading"><span><i class="spinner"></i>Carregando dados do estúdio</span></div>`;
    switch (state.page) {
      case "campaigns": return renderCampaigns();
      case "studio": return renderStudio();
      case "review": return renderReview();
      case "library": return renderLibrary();
      case "results": return renderResults();
      case "admin": return state.user.role === "admin" ? renderAdmin() : renderHome();
      default: return renderHome();
    }
  }

  function render() {
    if (!state.token || !state.user) return renderLogin();
    $("#app").innerHTML = renderShell();
    syncMobileSidebar();
    void loadGeneratedImages();
  }

  function syncMobileSidebar() {
    const isMobile = window.matchMedia("(max-width: 860px)").matches;
    const sidebar = $("#sidebar");
    const main = $(".main");
    const overlay = $(".mobile-overlay");
    const menuButton = $(".mobile-menu-button");
    if (!sidebar) return;

    if (!isMobile) state.mobileOpen = false;
    sidebar.classList.toggle("is-open", isMobile && state.mobileOpen);
    const closedOnMobile = isMobile && !state.mobileOpen;
    sidebar.inert = closedOnMobile;
    if (closedOnMobile) sidebar.setAttribute("aria-hidden", "true");
    else sidebar.removeAttribute("aria-hidden");
    if (main) main.inert = isMobile && state.mobileOpen;
    if (overlay) {
      overlay.classList.toggle("is-open", isMobile && state.mobileOpen);
      overlay.hidden = !isMobile || !state.mobileOpen;
      overlay.inert = overlay.hidden;
    }
    if (menuButton) {
      menuButton.setAttribute("aria-expanded", String(isMobile && state.mobileOpen));
      menuButton.setAttribute("aria-label", state.mobileOpen ? "Fechar menu" : "Abrir menu");
    }
  }

  function openModal(title, kicker, content, options = {}) {
    const root = $("#dialog-root");
    const previousDialog = $("dialog", root);
    if (previousDialog?.open) previousDialog.close();
    delete root.dataset.creativeDetail;
    root.innerHTML = `<dialog class="modal-backdrop"><div class="modal-card ${options.wide ? "modal-wide" : ""}"><div class="modal-head"><div class="modal-head-copy"><span class="eyebrow">${esc(kicker || "ESTÚDIO")}</span><h2>${esc(title)}</h2>${options.subtitle ? `<p>${esc(options.subtitle)}</p>` : ""}</div><button class="modal-close" type="button" aria-label="Fechar" data-action="close-modal">${icon("close")}</button></div><div class="modal-content">${content}</div></div></dialog>`;
    const dialog = $("dialog", root);
    dialog.addEventListener("click", event => { if (event.target === dialog) closeModal(); });
    dialog.addEventListener("cancel", event => { event.preventDefault(); closeModal(); });
    dialog.showModal();
    void loadGeneratedImages();
  }

  function closeModal() {
    const root = $("#dialog-root");
    const dialog = $("dialog", root);
    if (dialog?.open) dialog.close();
    root.innerHTML = "";
    state.compareVersions = null;
  }

  function campaignForm(campaign = null) {
    const edit = Boolean(campaign);
    const value = key => esc(campaign?.[key] || "");
    const status = campaign?.status || "active";
    return `<form data-form="${edit ? "campaign-edit" : "campaign-create"}">${edit ? `<input type="hidden" name="id" value="${esc(campaign.id)}" />` : ""}
      <div class="field-row"><div class="field"><label for="campaign-brand">Marca</label><input id="campaign-brand" name="brand" maxlength="100" value="${value("brand")}" placeholder="Ex.: Café da Praça" required /></div><div class="field"><label for="campaign-name">Nome da campanha</label><input id="campaign-name" name="name" maxlength="120" value="${value("name")}" placeholder="Ex.: Um intervalo que cabe no dia" required /></div></div>
      <div class="field"><label for="campaign-objective">Objetivo</label><textarea id="campaign-objective" name="objective" maxlength="320" placeholder="O que a campanha precisa movimentar?" required>${value("objective")}</textarea></div>
      <div class="field"><label for="campaign-audience">Público</label><textarea id="campaign-audience" name="audience" maxlength="700" placeholder="Para quem a mensagem precisa fazer sentido?" required>${value("audience")}</textarea></div>
      <div class="field"><label for="campaign-offer">Oferta e condições</label><textarea id="campaign-offer" name="offer" maxlength="420" placeholder="Inclua preço, prazo, limites e condições. Não serão presumidos pela IA." required>${value("offer")}</textarea></div>
      <div class="field-row"><div class="field"><label for="campaign-channel">Canal</label><input id="campaign-channel" name="channel" maxlength="100" value="${value("channel")}" placeholder="Ex.: Instagram + TikTok" required /></div><div class="field"><label for="campaign-tone">Tom de comunicação</label><input id="campaign-tone" name="tone" maxlength="180" value="${value("tone")}" placeholder="Ex.: direto, próximo, elegante" required /></div></div>
      ${edit ? `<div class="field"><label for="campaign-status">Estado</label><select name="status" id="campaign-status"><option value="active" ${status === "active" ? "selected" : ""}>Ativa</option><option value="paused" ${status === "paused" ? "selected" : ""}>Pausada</option><option value="completed" ${status === "completed" ? "selected" : ""}>Concluída</option></select></div>` : ""}
      <div class="modal-actions"><button class="button button-outline" type="button" data-action="close-modal">Cancelar</button><button class="button button-primary" type="submit">${icon(edit ? "check" : "plus")}${edit ? "Salvar campanha" : "Criar campanha"}</button></div>
    </form>`;
  }

  function showCampaignForm(campaign = null) {
    openModal(campaign ? "Editar campanha" : "Nova campanha", campaign ? "ATUALIZE O BRIEF" : "DÊ CONTEXTO À IDEIA", campaignForm(campaign), { subtitle: "A IA usa somente as informações salvas aqui." });
  }

  function showCampaignDetail(id) {
    const campaign = campaignFor(id);
    if (!campaign) return;
    const rows = state.data.results.filter(result => result.campaign_id === id);
    const spend = rows.reduce((sum, row) => sum + row.spend, 0);
    const revenue = rows.reduce((sum, row) => sum + row.revenue, 0);
    const conversions = rows.reduce((sum, row) => sum + row.conversions, 0);
    const creatives = state.data.creatives.filter(item => item.campaign_id === id);
    const canEdit = ["creator", "admin"].includes(state.user.role);
    const canCreateResult = ["creator", "admin"].includes(state.user.role);
    openModal(campaign.name, "CAMPANHA", `<div class="campaign-detail-hero">${campaignScene(campaign)}<div class="campaign-detail-hero-copy"><span>${esc(campaign.brand)} · ${esc(campaign.channel)}</span><h3>${esc(campaign.status === "active" ? "Em movimento" : campaign.status === "paused" ? "Pausada" : "Concluída")}</h3></div></div>
      <div class="detail-stat-row"><div class="detail-stat"><span>Investimento informado</span><strong>${money(spend)}</strong></div><div class="detail-stat"><span>Receita demonstrativa</span><strong>${money(revenue)}</strong></div><div class="detail-stat"><span>Conversões registradas</span><strong>${integer(conversions)}</strong></div></div>
      <div class="detail-block"><h3>Objetivo</h3><p>${esc(campaign.objective)}</p></div><div class="detail-block"><h3>Público e tom</h3><p>${esc(campaign.audience)}<br /><br /><b>Tom:</b> ${esc(campaign.tone)}</p></div><div class="detail-block"><h3>Oferta</h3><p>${esc(campaign.offer)}</p></div><div class="detail-block"><h3>Materiais vinculados</h3><div class="detail-creative-list">${creatives.map(item => `<button type="button" class="detail-creative-row" data-action="view-creative" data-id="${esc(item.id)}"><span class="status-dot" style="background:${item.status === "approved" ? "#35a17a" : item.status === "review" ? "#e9ad12" : item.status === "discarded" ? "#b85656" : "#888"}"></span><strong>${esc(item.concept)} · v${integer(item.current_version)}</strong>${statusPill(item.status)}</button>`).join("") || `<p class="empty-inline">Nenhum material nesta campanha.</p>`}</div></div>
      <div class="modal-actions">${canEdit ? `<button class="button button-outline" type="button" data-action="edit-campaign" data-id="${esc(campaign.id)}">${icon("edit")}Editar briefing</button><button class="button button-primary" type="button" data-action="campaign-to-studio" data-id="${esc(campaign.id)}">${icon("spark")}Criar variações</button>` : ""}${canCreateResult ? `<button class="button button-soft" type="button" data-action="new-result" data-id="${esc(campaign.id)}">${icon("plus")}Registrar resultado</button>` : ""}</div>`, { wide: true, subtitle: "Briefing, sinais e materiais da mesma campanha." });
  }

  function resultForm(campaignId = "") {
    const today = new Date().toISOString().slice(0, 10);
    const oneWeek = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
    return `<form data-form="result-create"><div class="field"><label for="result-campaign">Campanha</label><select name="campaign_id" id="result-campaign" required><option value="">Escolha uma campanha</option>${state.data.campaigns.map(item => `<option value="${esc(item.id)}" ${item.id === campaignId ? "selected" : ""}>${esc(item.brand)} · ${esc(item.name)}</option>`).join("")}</select></div><div class="field-row"><div class="field"><label for="result-title">Nome do anúncio</label><input id="result-title" name="title" maxlength="120" placeholder="Ex.: Vídeo do ritual de manhã" required /></div><div class="field"><label for="result-channel">Canal</label><input id="result-channel" name="channel" maxlength="100" placeholder="Ex.: Instagram" /></div></div><div class="field-row"><div class="field"><label for="result-start">Início do período</label><input id="result-start" name="period_start" type="date" value="${oneWeek}" required /></div><div class="field"><label for="result-end">Fim do período</label><input id="result-end" name="period_end" type="date" value="${today}" required /></div></div><div class="field-row"><div class="field"><label for="result-spend">Investimento (R$)</label><input id="result-spend" name="spend" type="number" step="0.01" min="0" placeholder="0,00" required /></div><div class="field"><label for="result-revenue">Receita atribuída (R$)</label><input id="result-revenue" name="revenue" type="number" step="0.01" min="0" placeholder="0,00" required /></div></div><div class="field-row"><div class="field"><label for="result-impressions">Impressões</label><input id="result-impressions" name="impressions" type="number" step="1" min="0" placeholder="0" required /></div><div class="field"><label for="result-clicks">Cliques</label><input id="result-clicks" name="clicks" type="number" step="1" min="0" placeholder="0" required /></div></div><div class="field"><label for="result-conversions">Conversões</label><input id="result-conversions" name="conversions" type="number" step="1" min="0" placeholder="0" required /></div><div class="field"><label for="result-notes">Observação</label><textarea id="result-notes" name="notes" maxlength="500" placeholder="Contexto que ajuda a interpretar o período"></textarea></div><div class="creator-callout">${icon("info")}Este registro será marcado como informado pela equipe. Os exemplos existentes são fictícios.</div><div class="modal-actions"><button class="button button-outline" type="button" data-action="close-modal">Cancelar</button><button class="button button-primary" type="submit">${icon("check")}Salvar resultado</button></div></form>`;
  }

  function showResultForm(campaignId = "") {
    openModal("Registrar resultado", "DADO MANUAL", resultForm(campaignId), { subtitle: "O estúdio não se conecta a contas de anúncios." });
  }

  function learningForm() {
    return `<form data-form="learning-create"><div class="field"><label for="learning-campaign">Campanha relacionada</label><select name="campaign_id" id="learning-campaign"><option value="">Aprendizado geral</option>${state.data.campaigns.map(item => `<option value="${esc(item.id)}">${esc(item.brand)} · ${esc(item.name)}</option>`).join("")}</select></div><div class="field"><label for="learning-title">Título</label><input id="learning-title" name="title" maxlength="120" placeholder="Ex.: A oferta funcionou melhor depois de..." required /></div><div class="field"><label for="learning-insight">O que a equipe aprendeu?</label><textarea id="learning-insight" name="insight" maxlength="800" placeholder="Registre o contexto e o que deve ser lembrado no próximo teste." required></textarea></div><div class="field"><label for="learning-evidence">Evidência ou contexto</label><textarea id="learning-evidence" name="evidence" maxlength="500" placeholder="Período, peça, comparação ou observação da equipe"></textarea></div><div class="modal-actions"><button class="button button-outline" type="button" data-action="close-modal">Cancelar</button><button class="button button-primary" type="submit">${icon("book")}Salvar aprendizado</button></div></form>`;
  }

  function creativeForm(creative = null, campaignId = "") {
    const edit = Boolean(creative);
    const value = key => esc(creative?.[key] || "");
    const label = { concept: "Conceito da rota", headline: "Título", opening: "Abertura", body: "Texto", cta: "Chamada para ação", visual_brief: "Briefing visual", rationale: "Critério da sugestão" };
    const max = { concept: 140, headline: 180, opening: 420, body: 1400, cta: 120, visual_brief: 900, rationale: 500 };
    const fields = Object.keys(label).map(key => `<div class="field"><label for="creative-${key}">${label[key]}</label>${key === "body" || key === "visual_brief" || key === "rationale" ? `<textarea id="creative-${key}" name="${key}" maxlength="${max[key]}" required>${value(key)}</textarea>` : `<input id="creative-${key}" name="${key}" maxlength="${max[key]}" value="${value(key)}" required />`}</div>`).join("");
    return `<form data-form="${edit ? "creative-edit" : "creative-create"}">${edit ? `<input type="hidden" name="id" value="${esc(creative.id)}" />` : `<div class="field"><label for="creative-campaign">Campanha</label><select name="campaign_id" id="creative-campaign" required><option value="">Escolha uma campanha</option>${state.data.campaigns.map(item => `<option value="${esc(item.id)}" ${item.id === campaignId ? "selected" : ""}>${esc(item.brand)} · ${esc(item.name)}</option>`).join("")}</select></div>`}${fields}${edit ? `<div class="field"><label for="change-note">O que mudou nesta versão?</label><input id="change-note" name="change_note" maxlength="240" placeholder="Ex.: deixei a oferta mais clara e ajustei o tom" required /></div>` : `<div class="field"><label for="change-note">Nota da versão</label><input id="change-note" name="change_note" maxlength="240" value="Primeira versão escrita pela equipe." /></div>`}<div class="modal-actions"><button class="button button-outline" type="button" data-action="close-modal">Cancelar</button><button class="button button-primary" type="submit">${icon("check")}${edit ? "Salvar nova versão" : "Criar rascunho"}</button></div></form>`;
  }

  function showCreativeForm(creative = null, campaignId = "") {
    openModal(creative ? `Editar · versão ${Number(creative.current_version || 0) + 1}` : "Criar peça manual", creative ? "NOVA VERSÃO" : "RASCUNHO DA EQUIPE", creativeForm(creative, campaignId), { wide: true, subtitle: creative ? "Salvar cria uma versão imutável no histórico." : "A peça começa como rascunho e precisa de revisão." });
  }

  function showCreativeDetail(id) {
    const item = state.data.creatives.find(creative => creative.id === id);
    if (!item) return;
    const campaign = campaignFor(item.campaign_id);
    const canEdit = ["creator", "admin"].includes(state.user.role);
    const canReview = ["reviewer", "admin"].includes(state.user.role);
    const events = state.data.reviewEvents.filter(event => event.creative_id === id).slice(0, 5);
    openModal(item.concept, "MATERIAL · V" + integer(item.current_version), `${creativeImageBlock(item)}<div class="campaign-detail-hero">${campaignScene(campaign)}<div class="campaign-detail-hero-copy"><span>${esc(campaignBrand(campaign))} · ${esc(campaignName(campaign))}</span><h3>${esc(statusLabel(item.status))}</h3></div></div><div class="detail-block"><span class="generated-badge">${esc(item.concept)}</span><h3>Título</h3><p>${esc(item.headline)}</p></div><div class="detail-block"><h3>Abertura</h3><p>${esc(item.opening)}</p></div><div class="detail-block"><h3>Texto</h3><p>${esc(item.body)}</p></div><div class="detail-block"><h3>Chamada para ação</h3><p>${esc(item.cta)}</p></div><div class="detail-block"><h3>Briefing visual</h3><p>${esc(item.visual_brief)}</p></div><div class="detail-block"><h3>Critério da sugestão</h3><p>${esc(item.rationale)}</p></div>${item.reviewer_comment ? `<div class="detail-block"><h3>Comentário de revisão</h3><p>${esc(item.reviewer_comment)}</p></div>` : ""}<div class="detail-block"><h3>Histórico de revisão</h3><div class="activity-list">${events.map(event => `<div class="activity-item"><span class="activity-marker"></span><div class="activity-copy"><p><b>${esc(event.actor_name)}</b> ${esc(event.to_status === "review" ? "enviou para revisão" : event.to_status === "approved" ? "aprovou" : event.to_status === "discarded" ? "pediu ajuste" : "reabriu")} esta peça</p><small>${esc(dateTime(event.created_at))}${event.comment ? ` · ${esc(event.comment)}` : ""}</small></div>${statusPill(event.to_status)}</div>`).join("") || `<p class="empty-inline">Sem movimentos registrados.</p>`}</div></div><div class="modal-actions"><button class="button button-outline" type="button" data-action="compare-creative" data-id="${esc(item.id)}">${icon("compare")}Comparar versões</button>${canEdit && item.status !== "review" ? `<button class="button button-soft" type="button" data-action="edit-creative" data-id="${esc(item.id)}">${icon("edit")}Editar</button>` : ""}${canEdit && ["draft", "discarded"].includes(item.status) ? `<button class="button button-primary" type="button" data-action="submit-review" data-id="${esc(item.id)}">Enviar para revisão</button>` : ""}${canReview && item.status === "review" ? `<button class="button button-primary" type="button" data-action="review-decision" data-id="${esc(item.id)}" data-choice="approved">${icon("check")}Aprovar</button><button class="button button-danger" type="button" data-action="review-decision" data-id="${esc(item.id)}" data-choice="discarded">Pedir ajuste</button>` : ""}${canEdit && item.status === "discarded" ? `<button class="button button-soft" type="button" data-action="reopen-creative" data-id="${esc(item.id)}">Reabrir rascunho</button>` : ""}</div>`, { wide: true, subtitle: `Estado ${statusLabel(item.status).toLowerCase()} · criado por ${item.author_name || userFor(item.created_by).name}` });
    $("#dialog-root").dataset.creativeDetail = id;
  }

  async function showCompare(id, preloaded = null) {
    try {
      const item = state.data.creatives.find(creative => creative.id === id);
      if (!item) return;
      const versions = preloaded || (await api(`/api/creatives/${encodeURIComponent(id)}/versions`)).versions;
      state.compareVersions = { creative: item, versions };
      renderCompareModal(versions.length > 1 ? versions[1].version_number : versions[0]?.version_number, versions[0]?.version_number);
    } catch (error) { showToast(error.message, "error"); }
  }

  function renderCompareModal(leftId, rightId) {
    const compare = state.compareVersions;
    if (!compare) return;
    const versions = compare.versions;
    const left = versions.find(item => Number(item.version_number) === Number(leftId)) || versions[versions.length - 1];
    const right = versions.find(item => Number(item.version_number) === Number(rightId)) || versions[0];
    const fields = [["concept", "Conceito"], ["headline", "Título"], ["opening", "Abertura"], ["body", "Texto"], ["cta", "Chamada para ação"], ["visual_brief", "Briefing visual"], ["rationale", "Critério"], ["change_note", "Nota da versão"]];
    const col = (version, isNew) => `<article class="version-column ${isNew ? "is-new" : ""}"><div class="version-label"><span>Versão ${integer(version.version_number)}</span><b>${isNew ? "ATUAL" : "ANTERIOR"}</b></div><div class="version-label"><span>${esc(version.editor_name || userFor(version.editor_id).name)}</span><span>${esc(dateTime(version.created_at))}</span></div>${fields.map(([key,label]) => `<div class="version-field ${(left?.[key] || "") !== (right?.[key] || "") ? "is-different" : ""}"><small>${label}</small><p>${esc(version[key])}</p></div>`).join("")}</article>`;
    const pick = (name, selected) => `<div class="field"><label for="compare-${name}">${name === "left" ? "Versão anterior" : "Versão atual"}</label><select id="compare-${name}" data-version-select="${name}">${versions.map(version => `<option value="${version.version_number}" ${Number(version.version_number) === Number(selected) ? "selected" : ""}>v${integer(version.version_number)} · ${esc(version.change_note || "sem nota")}</option>`).join("")}</select></div>`;
    openModal("Comparar versões", "HISTÓRICO IMUTÁVEL", `<div class="compare-pickers">${pick("left", left?.version_number)}${pick("right", right?.version_number)}</div><div class="compare-columns">${col(left, false)}${col(right, true)}</div><div class="modal-actions"><button class="button button-soft" type="button" data-action="view-creative" data-id="${esc(compare.creative.id)}">Voltar ao material</button><button class="button button-outline" type="button" data-action="close-modal">Fechar comparação</button></div>`, { wide: true, subtitle: "Os campos com fundo amarelo mudaram entre as versões escolhidas." });
  }

  function showSendReview(id) {
    const creative = state.data.creatives.find(item => item.id === id);
    if (!creative) return;
    openModal("Enviar para revisão?", "CONFIRA A VERSÃO", `<div class="creator-callout">${icon("info")}A versão ${integer(creative.current_version)} ficará congelada para revisão. Enquanto estiver na fila, não poderá ser editada.</div><div class="detail-block"><h3>${esc(creative.headline)}</h3><p>${esc(creative.body)}</p></div><form data-form="send-review"><input type="hidden" name="id" value="${esc(id)}" /><div class="field"><label for="send-note">Contexto para quem revisa <small>(opcional)</small></label><textarea id="send-note" name="comment" maxlength="600" placeholder="O que você quer que a pessoa observe nesta versão?"></textarea></div><div class="modal-actions"><button class="button button-outline" type="button" data-action="close-modal">Continuar no rascunho</button><button class="button button-primary" type="submit">${icon("review")}Enviar versão ${integer(creative.current_version)}</button></div></form>`, { subtitle: "O envio não significa aprovação." });
  }

  function showReviewDecision(id, choice) {
    const creative = state.data.creatives.find(item => item.id === id);
    if (!creative) return;
    const approving = choice === "approved";
    openModal(approving ? "Aprovar esta versão?" : "Pedir ajuste nesta versão?", "DECISÃO HUMANA", `<div class="detail-block"><h3>${esc(creative.headline)}</h3><p>${esc(creative.body)}</p></div><div class="creator-callout">${icon(approving ? "check" : "warning")}Você está decidindo a versão ${integer(creative.current_version)} de “${esc(creative.concept)}”. A decisão e seu comentário ficam registrados.</div><form data-form="review-decision"><input type="hidden" name="id" value="${esc(id)}" /><input type="hidden" name="status" value="${choice}" /><div class="field"><label for="review-comment">${approving ? "Observação para o histórico" : "Motivo do ajuste"}</label><textarea id="review-comment" name="comment" maxlength="600" ${approving ? "" : "required minlength=8"} placeholder="${approving ? "Ex.: oferta conferida; aprovado para revisão final do cliente." : "Explique o ajuste para a pessoa que criou o material."}"></textarea></div><div class="modal-actions"><button class="button button-outline" type="button" data-action="close-modal">Cancelar</button><button class="button ${approving ? "button-primary" : "button-danger"}" type="submit">${icon(approving ? "check" : "edit")}${approving ? "Confirmar aprovação" : "Registrar pedido de ajuste"}</button></div></form>`, { subtitle: "Somente revisor e administrador podem confirmar esta ação." });
  }

  function showReopen(id) {
    const creative = state.data.creatives.find(item => item.id === id);
    if (!creative) return;
    openModal("Reabrir material?", "VOLTAR AO RASCUNHO", `<p>“${esc(creative.concept)}” voltará para rascunho e poderá receber uma nova versão.</p><form data-form="reopen-creative"><input type="hidden" name="id" value="${esc(id)}" /><div class="field"><label for="reopen-comment">Nota para o histórico</label><input id="reopen-comment" name="comment" maxlength="600" value="Reaberto pela equipe para nova edição." required /></div><div class="modal-actions"><button class="button button-outline" type="button" data-action="close-modal">Cancelar</button><button class="button button-primary" type="submit">Reabrir rascunho</button></div></form>`);
  }

  function showLogout() {
    generatedImageUrls.forEach(url => URL.revokeObjectURL(url));
    generatedImageUrls.clear();
    state.generatingImageIds.clear();
    state.imageErrors.clear();
    state.token = "";
    state.user = null;
    state.data = null;
    state.error = "";
    localStorage.removeItem("motevolta_token");
    render();
  }

  function showLoadingForm(form, label = "Salvando") {
    const button = $("button[type=submit]", form);
    if (button) {
      button.disabled = true;
      button.dataset.previousLabel = button.innerHTML;
      button.innerHTML = `<i class="spinner" style="width:16px;height:16px;border-width:2px"></i>${label}`;
    }
  }

  function formValues(form) {
    const values = Object.fromEntries(new FormData(form).entries());
    delete values.id;
    return values;
  }

  async function refreshData(renderView = true) {
    const response = await api("/api/bootstrap");
    state.data = response;
    state.user = response.user;
    if (renderView) render();
  }

  async function generateImagesFor(ids) {
    const pending = ids.filter(id => {
      const creative = state.data?.creatives.find(item => item.id === id);
      return creative && !creative.generated_image_id;
    });
    if (!pending.length) return;
    pending.forEach(id => {
      state.generatingImageIds.add(id);
      state.imageErrors.delete(id);
    });
    if (["studio", "library"].includes(state.page) && !$("dialog", $("#dialog-root"))?.open) render();
    else {
      const dialog = $("dialog", $("#dialog-root"));
      const button = dialog && $$("[data-action=generate-image]", dialog).find(item => item.dataset.id === pending[0]);
      if (button) { button.disabled = true; button.innerHTML = `<i class="spinner" style="width:15px;height:15px;border-width:2px"></i>Gerando imagem`; }
    }

    let succeeded = 0;
    let failures = 0;
    for (let index = 0; index < pending.length; index++) {
      const id = pending[index];
      try {
        await api(`/api/creatives/${encodeURIComponent(id)}/image`, { method: "POST", body: {} });
        state.imageErrors.delete(id);
        succeeded++;
      } catch (error) {
        state.imageErrors.set(id, error.message);
        failures++;
        if (error.code === "ai_image_quota_reached") {
          pending.slice(index + 1).forEach(nextId => {
            state.imageErrors.set(nextId, "A cota diária de imagens foi alcançada.");
            state.generatingImageIds.delete(nextId);
            failures++;
          });
        }
        if (error.code === "session_expired" || error.status === 401) {
          pending.forEach(nextId => state.generatingImageIds.delete(nextId));
          showLogout();
          showToast("Sua sessão expirou. Entre novamente.", "error");
          return;
        }
      }
      state.generatingImageIds.delete(id);
      await refreshData(false).catch(() => {});
      if (["studio", "library"].includes(state.page) && !$("dialog", $("#dialog-root"))?.open) render();
      else if ($("#dialog-root")?.dataset.creativeDetail === id) showCreativeDetail(id);
      if (state.data?.usage?.images?.used >= state.data?.usage?.images?.limit) {
        pending.slice(index + 1).forEach(nextId => {
          state.imageErrors.set(nextId, "A cota diária de imagens foi alcançada.");
          state.generatingImageIds.delete(nextId);
          failures++;
        });
        break;
      }
    }
    if (["studio", "library"].includes(state.page) && !$("dialog", $("#dialog-root"))?.open) render();
    else if ($("#dialog-root")?.dataset.creativeDetail) showCreativeDetail($("#dialog-root").dataset.creativeDetail);
    if (succeeded && !failures) showToast(`${succeeded === 1 ? "Imagem gerada" : `${succeeded} imagens geradas`} e salvas nos materiais.`);
    else if (succeeded) showToast(`${succeeded} imagens geradas; ${failures} não foram concluídas. Você pode tentar novamente em cada rota.`, "error");
    else if (failures) showToast("As imagens não foram concluídas. Verifique a cota e tente novamente em cada rota.", "error");
  }

  async function handleForm(event) {
    const form = event.target.closest("form[data-form]");
    if (!form) return;
    event.preventDefault();
    const kind = form.dataset.form;
    const values = formValues(form);
    const submitter = event.submitter;
    if (kind !== "login") showLoadingForm(form, kind === "generate" ? "Criando rotas" : "Salvando");
    try {
      if (kind === "login") {
        state.error = "";
        const userId = $("input[name=user_id]", form).value;
        const response = await api("/api/login", { method: "POST", body: { user_id: userId, password: values.password }, auth: false });
        state.token = response.token;
        state.user = response.user;
        localStorage.setItem("motevolta_token", response.token);
        state.page = "home";
        await refreshData();
        showToast(`Bem-vindo, ${response.user.name.split(" ")[0]}.`);
        return;
      }
      if (kind === "generate") {
        const response = await api("/api/generate", { method: "POST", body: { campaign_id: values.campaign_id, direction: values.direction, image_ratio: values.image_ratio } });
        state.lastGeneratedIds = response.variations.map(item => item.id);
        state.selectedCampaign = values.campaign_id;
        state.selectedImageRatio = values.image_ratio || "4:3";
        await refreshData();
        showToast("Três rotas foram salvas. O estúdio está criando uma imagem para cada uma.");
        void generateImagesFor(state.lastGeneratedIds);
        return;
      }
      if (kind === "campaign-create") {
        await api("/api/campaigns", { method: "POST", body: values });
        closeModal();
        await refreshData();
        showToast("Campanha criada com o briefing informado.");
        return;
      }
      if (kind === "campaign-edit") {
        const id = $("input[name=id]", form).value;
        await api(`/api/campaigns/${encodeURIComponent(id)}`, { method: "PATCH", body: values });
        closeModal();
        await refreshData();
        showToast("Briefing atualizado.");
        return;
      }
      if (kind === "result-create") {
        await api("/api/results", { method: "POST", body: values });
        closeModal();
        await refreshData();
        showToast("Resultado manual registrado.");
        return;
      }
      if (kind === "learning-create") {
        await api("/api/learnings", { method: "POST", body: values });
        closeModal();
        state.libraryTab = "learnings";
        await refreshData();
        showToast("Aprendizado adicionado à biblioteca.");
        return;
      }
      if (kind === "creative-create") {
        await api("/api/creatives", { method: "POST", body: values });
        closeModal();
        await refreshData();
        showToast("Rascunho manual criado.");
        return;
      }
      if (kind === "creative-edit") {
        const id = $("input[name=id]", form).value;
        await api(`/api/creatives/${encodeURIComponent(id)}`, { method: "PATCH", body: values });
        closeModal();
        await refreshData();
        showToast("Nova versão salva no histórico.");
        return;
      }
      if (kind === "send-review") {
        const id = $("input[name=id]", form).value;
        await api(`/api/creatives/${encodeURIComponent(id)}/status`, { method: "PATCH", body: { status: "review", comment: values.comment } });
        closeModal();
        await refreshData();
        showToast("Versão enviada para revisão.");
        return;
      }
      if (kind === "review-decision") {
        const id = $("input[name=id]", form).value;
        const status = $("input[name=status]", form).value;
        await api(`/api/creatives/${encodeURIComponent(id)}/status`, { method: "PATCH", body: { status, comment: values.comment } });
        closeModal();
        await refreshData();
        showToast(status === "approved" ? "Aprovação registrada por uma pessoa." : "Pedido de ajuste registrado.");
        return;
      }
      if (kind === "reopen-creative") {
        const id = $("input[name=id]", form).value;
        await api(`/api/creatives/${encodeURIComponent(id)}/status`, { method: "PATCH", body: { status: "draft", comment: values.comment } });
        closeModal();
        await refreshData();
        showToast("Material devolvido ao rascunho.");
      }
    } catch (error) {
      if (kind === "login") {
        state.error = error.message;
        renderLogin();
        return;
      }
      const button = $("button[type=submit]", form);
      if (button) { button.disabled = false; button.innerHTML = button.dataset.previousLabel || "Tentar novamente"; }
      if (error.code === "session_expired" || error.status === 401 && kind !== "login") {
        showLogout();
        showToast("Sua sessão expirou. Entre novamente.", "error");
        return;
      }
      if (kind === "generate") await refreshData().catch(() => {});
      showToast(error.message, "error");
      if (error.code === "ai_quota_reached" && state.data) {
        state.data.usage.used = error.payload?.used ?? state.data.usage.limit;
        state.data.usage.blocked = true;
        render();
      }
    }
  }

  async function handleClick(event) {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    const id = button.dataset.id;
    if (action === "select-login") {
      state.loginRole = button.dataset.user;
      state.error = "";
      renderLogin();
      $("#login-password")?.focus();
      return;
    }
    if (action === "navigate") {
      state.page = button.dataset.page || "home";
      state.query = "";
      state.filter = "all";
      state.mobileOpen = false;
      render();
      $("#page-content h1")?.focus();
      return;
    }
    if (action === "toggle-mobile") {
      state.mobileOpen = !state.mobileOpen;
      render();
      (state.mobileOpen ? $("#sidebar .nav-item") : $(".mobile-menu-button"))?.focus();
      return;
    }
    if (action === "close-mobile") {
      state.mobileOpen = false;
      render();
      $(".mobile-menu-button")?.focus();
      return;
    }
    if (action === "logout" || action === "switch-profile") { state.loginRole = state.user?.id || "demo-criador"; showLogout(); return; }
    if (action === "close-modal") { closeModal(); return; }
    if (action === "close-toast") { $("#toast-root").innerHTML = ""; return; }
    if (action === "generate-image") { await generateImagesFor([id]); return; }
    if (action === "new-campaign") { showCampaignForm(); return; }
    if (action === "open-campaign") { showCampaignDetail(id); return; }
    if (action === "edit-campaign") { const campaign = campaignFor(id); if (campaign) showCampaignForm(campaign); return; }
    if (action === "campaign-to-studio") { state.selectedCampaign = id; state.page = "studio"; closeModal(); render(); return; }
    if (action === "new-result") { showResultForm(id || ""); return; }
    if (action === "new-learning") { openModal("Registrar aprendizado", "MEMÓRIA DE CAMPANHA", learningForm(), { subtitle: "Registre o contexto e a evidência para o próximo ciclo." }); return; }
    if (action === "manual-creative") { showCreativeForm(null, state.selectedCampaign); return; }
    if (action === "view-creative") { closeModal(); showCreativeDetail(id); return; }
    if (action === "edit-creative") { const item = state.data.creatives.find(creative => creative.id === id); if (item) showCreativeForm(item); return; }
    if (action === "compare-creative") { closeModal(); await showCompare(id); return; }
    if (action === "submit-review") { closeModal(); showSendReview(id); return; }
    if (action === "review-decision") { closeModal(); showReviewDecision(id, button.dataset.choice); return; }
    if (action === "reopen-creative") { closeModal(); showReopen(id); return; }
    if (action === "library-tab") { state.libraryTab = button.dataset.tab; state.query = ""; render(); return; }
  }

  function handleInput(event) {
    const input = event.target;
    if (input.matches("[data-search]")) {
      state.query = input.value;
      const query = state.query.trim().toLowerCase();
      const selector = input.dataset.search === "campaigns" ? ".campaign-card" : input.dataset.search === "library" ? ".searchable-card" : "";
      if (selector) $$(selector).forEach(card => { card.hidden = !card.dataset.searchable?.toLowerCase().includes(query); });
      return;
    }
    if (input.matches("#studio-campaign")) {
      state.selectedCampaign = input.value;
      const campaign = campaignFor(input.value);
      const brand = $("#studio-summary-brand");
      const text = $("#studio-summary-text");
      if (brand) brand.textContent = campaign?.brand || "";
      if (text) text.textContent = campaign ? `${campaign.objective} Público: ${campaign.audience}` : "Escolha uma campanha para carregar o briefing.";
      const results = $("#studio-results");
      if (results && event.type === "change") {
        results.outerHTML = renderStudioResults(input.value);
        void loadGeneratedImages();
      }
      return;
    }
    if (input.matches("#studio-image-ratio")) {
      state.selectedImageRatio = input.value;
      return;
    }
    if (input.matches("[data-version-select]")) {
      const left = $("#compare-left")?.value;
      const right = $("#compare-right")?.value;
      renderCompareModal(left, right);
    }
  }

  function handleKeydown(event) {
    if (event.key === "Escape") {
      if ($("dialog", $("#dialog-root"))?.open) {
        event.preventDefault();
        closeModal();
      }
      if (state.mobileOpen) {
        event.preventDefault();
        state.mobileOpen = false;
        render();
        $(".mobile-menu-button")?.focus();
      }
    }
    const card = event.target.closest(".campaign-card[role=button]");
    if (card && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      showCampaignDetail(card.dataset.id);
    }
  }

  async function boot() {
    document.addEventListener("click", handleClick);
    document.addEventListener("submit", handleForm);
    document.addEventListener("input", handleInput);
    document.addEventListener("change", handleInput);
    document.addEventListener("keydown", handleKeydown);
    window.addEventListener("resize", syncMobileSidebar, { passive: true });
    if (!state.token) { renderLogin(); return; }
    $("#app").innerHTML = `<div class="loading-screen"><div class="loading-card"><img src="./media/motevolta-logo.png" alt="Motevolta" width="660" height="220" /><p>Preparando o estúdio de campanhas.</p><i class="loader-dot"></i><i class="loader-dot"></i><i class="loader-dot"></i></div></div>`;
    try {
      const response = await api("/api/bootstrap");
      state.data = response;
      state.user = response.user;
      render();
    } catch (error) {
      showLogout();
      state.error = error.message;
      renderLogin();
    }
  }

  boot();
})();


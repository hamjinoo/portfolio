/** @typedef {{ id: number, title: string, url: string, favIconUrl?: string, active: boolean, pinned: boolean, windowId: number, groupId: number }} TabInfo */

class TabFlow {
  constructor() {
    /** @type {TabInfo[]} */
    this.tabs = [];
    /** @type {TabInfo[]} */
    this.filteredTabs = [];
    this.selectedIndex = 0;
    this.isGrouped = false;

    this.els = {
      searchInput: document.getElementById("searchInput"),
      tabList: document.getElementById("tabList"),
      tabCount: document.getElementById("tabCount"),
      statusText: document.getElementById("statusText"),
      searchShortcut: document.getElementById("searchShortcut"),
      btnGroupByDomain: document.getElementById("btnGroupByDomain"),
      btnCloseDuplicates: document.getElementById("btnCloseDuplicates"),
      btnCloseOther: document.getElementById("btnCloseOther"),
    };

    this.init();
  }

  async init() {
    await this.loadTabs();
    this.bindEvents();
    this.els.searchInput.focus();
  }

  async loadTabs() {
    this.tabs = await chrome.tabs.query({});
    this.filteredTabs = [...this.tabs];
    this.selectedIndex = 0;
    this.updateCount();
    this.render();
  }

  bindEvents() {
    this.els.searchInput.addEventListener("input", () => this.onSearch());

    document.addEventListener("keydown", (e) => this.onKeyDown(e));

    this.els.btnGroupByDomain.addEventListener("click", () =>
      this.toggleGroupByDomain()
    );

    this.els.btnCloseDuplicates.addEventListener("click", () =>
      this.closeDuplicates()
    );

    this.els.btnCloseOther.addEventListener("click", () =>
      this.closeOtherTabs()
    );
  }

  onSearch() {
    const query = this.els.searchInput.value.toLowerCase().trim();

    if (!query) {
      this.filteredTabs = [...this.tabs];
    } else {
      this.filteredTabs = this.tabs.filter(
        (tab) =>
          tab.title.toLowerCase().includes(query) ||
          tab.url.toLowerCase().includes(query)
      );
    }

    this.selectedIndex = 0;
    this.render();
    this.updateStatus(
      query
        ? `${this.filteredTabs.length} result${this.filteredTabs.length !== 1 ? "s" : ""}`
        : "Ready"
    );
  }

  onKeyDown(e) {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        this.selectedIndex = Math.min(
          this.selectedIndex + 1,
          this.filteredTabs.length - 1
        );
        this.render();
        this.scrollToSelected();
        break;
      case "ArrowUp":
        e.preventDefault();
        this.selectedIndex = Math.max(this.selectedIndex - 1, 0);
        this.render();
        this.scrollToSelected();
        break;
      case "Enter":
        e.preventDefault();
        if (this.filteredTabs[this.selectedIndex]) {
          this.switchToTab(this.filteredTabs[this.selectedIndex]);
        }
        break;
      case "Delete":
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          if (this.filteredTabs[this.selectedIndex]) {
            this.closeTab(this.filteredTabs[this.selectedIndex].id);
          }
        }
        break;
      case "Escape":
        if (this.els.searchInput.value) {
          this.els.searchInput.value = "";
          this.onSearch();
        } else {
          window.close();
        }
        break;
    }
  }

  scrollToSelected() {
    const selected = this.els.tabList.querySelector(".tab-item.selected");
    if (selected) {
      selected.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }

  getDuplicates() {
    const seen = new Map();
    const duplicateIds = new Set();

    for (const tab of this.tabs) {
      const url = tab.url.replace(/\/$/, "");
      if (seen.has(url)) {
        duplicateIds.add(tab.id);
      } else {
        seen.set(url, tab.id);
      }
    }
    return duplicateIds;
  }

  render() {
    const duplicateIds = this.getDuplicates();
    const query = this.els.searchInput.value.toLowerCase().trim();

    if (this.filteredTabs.length === 0) {
      this.els.tabList.innerHTML = `
        <div class="empty-state">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <div>No tabs found</div>
        </div>
      `;
      return;
    }

    if (this.isGrouped) {
      this.renderGrouped(duplicateIds, query);
    } else {
      this.renderFlat(duplicateIds, query);
    }
  }

  renderFlat(duplicateIds, query) {
    this.els.tabList.innerHTML = this.filteredTabs
      .map((tab, i) => this.renderTabItem(tab, i, duplicateIds, query))
      .join("");
    this.attachTabListeners();
  }

  renderGrouped(duplicateIds, query) {
    const groups = new Map();
    for (const tab of this.filteredTabs) {
      let domain;
      try {
        domain = new URL(tab.url).hostname || "Other";
      } catch {
        domain = "Other";
      }
      if (!groups.has(domain)) groups.set(domain, []);
      groups.get(domain).push(tab);
    }

    const colors = [
      "#6366f1",
      "#06b6d4",
      "#22c55e",
      "#f59e0b",
      "#ef4444",
      "#ec4899",
      "#8b5cf6",
    ];
    let globalIdx = 0;
    let html = "";
    let colorIdx = 0;

    for (const [domain, tabs] of groups) {
      const color = colors[colorIdx % colors.length];
      html += `
        <div class="group-header">
          <span class="group-dot" style="background:${color}"></span>
          ${this.escapeHtml(domain)}
          <span class="group-count">${tabs.length}</span>
        </div>
      `;
      for (const tab of tabs) {
        html += this.renderTabItem(tab, globalIdx, duplicateIds, query);
        globalIdx++;
      }
      colorIdx++;
    }

    this.els.tabList.innerHTML = html;
    this.attachTabListeners();
  }

  renderTabItem(tab, index, duplicateIds, query) {
    const isSelected = index === this.selectedIndex;
    const isDuplicate = duplicateIds.has(tab.id);

    let classes = "tab-item";
    if (isSelected) classes += " selected";
    if (tab.active) classes += " active-tab";
    if (isDuplicate) classes += " duplicate";

    const title = query
      ? this.highlightText(tab.title || "Untitled", query)
      : this.escapeHtml(tab.title || "Untitled");

    let displayUrl;
    try {
      const url = new URL(tab.url);
      displayUrl = url.hostname + url.pathname;
    } catch {
      displayUrl = tab.url;
    }
    if (displayUrl.length > 60) {
      displayUrl = displayUrl.substring(0, 60) + "...";
    }

    const favicon = tab.favIconUrl
      ? `<img class="tab-favicon" src="${this.escapeHtml(tab.favIconUrl)}" alt="" onerror="this.outerHTML='<div class=\\'tab-favicon-placeholder\\'>🌐</div>'">`
      : '<div class="tab-favicon-placeholder">🌐</div>';

    let badges = "";
    if (tab.pinned)
      badges += '<span class="tab-badge badge-pinned">PIN</span>';
    if (isDuplicate)
      badges += '<span class="tab-badge badge-duplicate">DUP</span>';

    return `
      <div class="${classes}" data-tab-id="${tab.id}" data-window-id="${tab.windowId}">
        ${favicon}
        <div class="tab-info">
          <div class="tab-title">${title}</div>
          <div class="tab-url">${this.escapeHtml(displayUrl)}</div>
        </div>
        ${badges}
        <button class="tab-close" data-close-id="${tab.id}" title="Close tab">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    `;
  }

  attachTabListeners() {
    this.els.tabList.querySelectorAll(".tab-item").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (e.target.closest(".tab-close")) return;
        const tabId = parseInt(el.dataset.tabId);
        const tab = this.tabs.find((t) => t.id === tabId);
        if (tab) this.switchToTab(tab);
      });
    });

    this.els.tabList.querySelectorAll(".tab-close").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const tabId = parseInt(btn.dataset.closeId);
        this.closeTab(tabId);
      });
    });
  }

  async switchToTab(tab) {
    await chrome.tabs.update(tab.id, { active: true });
    await chrome.windows.update(tab.windowId, { focused: true });
    window.close();
  }

  async closeTab(tabId) {
    try {
      await chrome.tabs.remove(tabId);
      this.tabs = this.tabs.filter((t) => t.id !== tabId);
      this.filteredTabs = this.filteredTabs.filter((t) => t.id !== tabId);
      if (this.selectedIndex >= this.filteredTabs.length) {
        this.selectedIndex = Math.max(0, this.filteredTabs.length - 1);
      }
      this.updateCount();
      this.render();
      this.showToast("Tab closed");
    } catch {
      this.showToast("Could not close tab");
    }
  }

  toggleGroupByDomain() {
    this.isGrouped = !this.isGrouped;
    this.els.btnGroupByDomain.style.borderColor = this.isGrouped
      ? "var(--primary)"
      : "";
    this.els.btnGroupByDomain.style.color = this.isGrouped
      ? "var(--primary)"
      : "";
    this.render();
    this.updateStatus(
      this.isGrouped ? "Grouped by domain" : "Ready"
    );
  }

  async closeDuplicates() {
    const duplicateIds = this.getDuplicates();
    if (duplicateIds.size === 0) {
      this.showToast("No duplicates found");
      return;
    }

    try {
      await chrome.tabs.remove([...duplicateIds]);
      this.showToast(`Closed ${duplicateIds.size} duplicate${duplicateIds.size > 1 ? "s" : ""}`);
      await this.loadTabs();
    } catch {
      this.showToast("Error closing duplicates");
    }
  }

  async closeOtherTabs() {
    const [activeTab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    const toClose = this.tabs.filter(
      (t) => t.id !== activeTab.id && !t.pinned
    );

    if (toClose.length === 0) {
      this.showToast("No other tabs to close");
      return;
    }

    try {
      await chrome.tabs.remove(toClose.map((t) => t.id));
      this.showToast(`Closed ${toClose.length} tab${toClose.length > 1 ? "s" : ""}`);
      await this.loadTabs();
    } catch {
      this.showToast("Error closing tabs");
    }
  }

  updateCount() {
    const total = this.tabs.length;
    this.els.tabCount.textContent = `${total} tab${total !== 1 ? "s" : ""}`;
  }

  updateStatus(text) {
    this.els.statusText.textContent = text;
  }

  highlightText(text, query) {
    const escaped = this.escapeHtml(text);
    const escapedQuery = this.escapeHtml(query);
    const regex = new RegExp(`(${escapedQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    return escaped.replace(regex, '<span class="highlight">$1</span>');
  }

  escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  showToast(message) {
    let toast = document.querySelector(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2000);
  }
}

document.addEventListener("DOMContentLoaded", () => new TabFlow());

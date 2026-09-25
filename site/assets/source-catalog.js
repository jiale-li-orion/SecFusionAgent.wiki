(function () {
  const data = window.SOURCE_CATALOG;
  if (!data) return;

  const initialHash = decodeURIComponent(location.hash || "");
  if (initialHash.startsWith("#")) {
    history.replaceState(null, "", location.pathname + location.search);
  }

  const root = document.querySelector("[data-source-catalog]");
  const nav = document.querySelector("[data-source-catalog-nav]");
  if (!root || !nav) return;

  const statusLabels = data.statusLabels || {};
  const columnLabels = data.columnLabels || ["Source", "Role", "Path", "Status"];
  const countLabel = data.countLabel || "items";

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function statusBadge(status) {
    const badge = el("span", "catalog-status catalog-status--" + status, statusLabels[status] || status);
    return badge;
  }

  data.categories.forEach((category) => {
    const navLink = el("a", "catalog-nav-link");
    navLink.href = "#" + category.id;
    navLink.append(el("span", null, category.no), el("strong", null, category.title));
    nav.append(navLink);

    const section = el("section", "catalog-category");
    section.id = category.id;

    const head = el("header", "catalog-category-head");
    const number = el("span", "catalog-category-no", category.no);
    const titleWrap = el("div");
    titleWrap.append(el("h2", null, category.title), el("p", null, category.summary));
    head.append(number, titleWrap);

    const meta = el("div", "catalog-category-meta");
    category.meta.forEach((item) => {
      const block = el("div");
      block.append(el("span", null, item.label), el("strong", null, item.value));
      meta.append(block);
    });

    section.append(head, meta);

    category.groups.forEach((group) => {
      const groupEl = el("div", "catalog-group");
      const groupHead = el("div", "catalog-group-head");
      const groupTitle = el("div", "catalog-group-title");
      groupTitle.append(el("h3", null, group.title), el("span", "catalog-group-count", `${group.items.length} ${countLabel}`));
      groupHead.append(groupTitle);
      if (group.note) groupHead.append(el("p", null, group.note));
      groupEl.append(groupHead);

      const columns = el("div", "catalog-source-columns");
      columnLabels.forEach((label) => columns.append(el("span", null, label)));
      groupEl.append(columns);

      const list = el("div", "catalog-source-list");
      group.items.forEach((item) => {
        const row = el("article", "catalog-source-row");
        const source = el("div", "catalog-source-name");
        if (item.url) {
          const link = el("a", null, item.name);
          link.href = item.url;
          link.target = "_blank";
          link.rel = "noreferrer";
          source.append(link);
        } else {
          source.append(el("strong", null, item.name));
        }
        if (item.kind) source.append(el("span", null, item.kind));

        const role = el("p", "catalog-source-role", item.role);

        const handling = el("div", "catalog-source-handling");
        if (item.path) handling.append(el("code", null, item.path));
        if (item.note) handling.append(el("span", null, item.note));

        const state = el("div", "catalog-source-state");
        state.append(statusBadge(item.status));
        if (item.impl) state.append(el("small", null, item.impl));

        row.append(source, role, handling, state);
        list.append(row);
      });
      groupEl.append(list);
      section.append(groupEl);
    });

    if (category.decision) {
      const decision = el("aside", "catalog-decision");
      decision.append(el("strong", null, category.decision.title), el("p", null, category.decision.text));
      section.append(decision);
    }

    root.append(section);
  });

  const navLinks = [...nav.querySelectorAll(".catalog-nav-link")];
  const sections = [...root.querySelectorAll(".catalog-category")];
  const setActive = (id) => {
    navLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${id}`) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };
  const headerOffset = () => (document.querySelector(".topbar")?.getBoundingClientRect().height || 0) + 18;
  const scrollToCategory = (id) => {
    const target = document.getElementById(id);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - headerOffset();
    const html = document.documentElement;
    const previousScrollBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, Math.max(0, top));
    requestAnimationFrame(() => { html.style.scrollBehavior = previousScrollBehavior; });
    setActive(id);
  };
  const syncActiveFromScroll = () => {
    if (!sections.length) return;
    const cutoff = window.scrollY + headerOffset() + 36;
    let current = sections[0];
    for (const section of sections) {
      if (section.offsetTop <= cutoff) current = section;
      else break;
    }
    setActive(current.id);
  };

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const id = link.getAttribute("href")?.slice(1);
      if (!id) return;
      event.preventDefault();
      history.replaceState(null, "", `#${id}`);
      scrollToCategory(id);
    });
  });
  window.addEventListener("scroll", syncActiveFromScroll, { passive: true });
  window.addEventListener("resize", syncActiveFromScroll);

  if (initialHash.startsWith("#") && document.querySelector(initialHash)) {
    const id = initialHash.slice(1);
    const restoreAndScroll = () => {
      history.replaceState(null, "", `${location.pathname}${location.search}#${id}`);
      scrollToCategory(id);
    };
    requestAnimationFrame(() => requestAnimationFrame(restoreAndScroll));
    window.addEventListener("load", restoreAndScroll, { once: true });
    setTimeout(restoreAndScroll, 180);
  } else {
    syncActiveFromScroll();
  }
})();

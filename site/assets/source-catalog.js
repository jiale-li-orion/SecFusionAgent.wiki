(function () {
  const data = window.SOURCE_CATALOG;
  if (!data) return;

  const root = document.querySelector("[data-source-catalog]");
  const nav = document.querySelector("[data-source-catalog-nav]");
  if (!root || !nav) return;

  const statusLabels = data.statusLabels || {};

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
      groupHead.append(el("h3", null, group.title));
      if (group.note) groupHead.append(el("p", null, group.note));
      groupEl.append(groupHead);

      const list = el("div", "catalog-source-list");
      group.items.forEach((item) => {
        const row = el("article", "catalog-source-row");
        const source = el("div", "catalog-source-name");
        source.append(el("strong", null, item.name));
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

  const hash = decodeURIComponent(location.hash || "");
  if (hash && document.querySelector(hash)) {
    requestAnimationFrame(() => document.querySelector(hash).scrollIntoView({ block: "start" }));
  }
})();

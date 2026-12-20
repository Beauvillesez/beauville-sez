(() => {
  "use strict";
  const groups = document.getElementById("questions");
  const entries = [...groups.querySelectorAll("details")];
  const languages = [...document.querySelectorAll(".bz-lang a")];
  const setLangLinks = id => languages.forEach(link => { link.hash = id || ""; });
  const oldLinks = new Map([
    ["fees", "register-marriage"], ["governance", "beauville"], ["travel-stamps", "digital-passport"]
  ]);
  const activate = target => {
    entries.forEach(item => { if (item !== target && item.open) item.open = false; });
    if (target) target.open = true;
    setLangLinks(target && target.id);
  };
  const showLinkedAnswer = () => {
    const hash = location.hash.slice(1);
    const target = entries.find(item => item.id === (oldLinks.get(hash) || hash));
    if (!target) return;
    activate(target);
    requestAnimationFrame(() => {
      target.scrollIntoView({block:"start"});
      target.querySelector("summary").focus({preventScroll:true});
    });
  };
  window.addEventListener("hashchange", showLinkedAnswer);
  showLinkedAnswer();
  document.querySelectorAll(".direct a").forEach(link => {
    link.addEventListener("click", e => {
      if (link.hash === location.hash && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        e.preventDefault();
        showLinkedAnswer();
      }
    });
  });

  for (const item of entries) {
    const summary = item.querySelector("summary");
    summary.addEventListener("click", () => {
      // Use the disclosure's state after the native click, including keyboard activation.
      setTimeout(() => {
        const active = item.open ? item : null;
        activate(active);
        const suffix = active ? "#" + active.id : "";
        try { history.replaceState(history.state, "", location.pathname + location.search + suffix); }
        catch { /* A file viewer can restrict changes to its address. */ }
        if (active) {
          const r = summary.getBoundingClientRect();
          if (r.top < 8 || r.bottom > window.innerHeight - 120) {
            item.scrollIntoView({block:"start"});
          }
        }
      }, 0);
    });
  }
  // Print every answer, then restore the reader's selected item.
  let previous;
  window.addEventListener("beforeprint", () => {
    if (previous) return;
    previous = entries.filter(item => !item.open);
    entries.forEach(item => item.removeAttribute("name"));
    entries.forEach(item => { item.open = true; });
  });
  window.addEventListener("afterprint", () => {
    if (!previous) return;
    previous.forEach(item => { item.open = false; });
    entries.forEach(item => item.setAttribute("name", "beauville-questions"));
    previous = undefined;
  });
})();

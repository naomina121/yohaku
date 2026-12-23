"use strict";
async function start() {
  const {
    core: { invoke },
    window: { getCurrentWindow },
  } = window.__TAURI__;
  const win = getCurrentWindow();

  const $ = (id) => document.getElementById(id);
  const paths = {
    logo: '<path d="M5 4h11a3 3 0 0 1 3 3v14l-7-3-7 3V4zM9 8h6M9 12h5"/>',
    write:
      '<path d="M14 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9M12 12l-1 4 4-1 7-7-3-3-7 7z"/>',
    home: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 10h16M9 10v10"/>',
    bookmark: '<path d="M6 4h12a1 1 0 0 1 1 1v16l-7-5-7 5V5a1 1 0 0 1 1-1z"/>',
    users:
      '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v2"/>',
    settings:
      '<circle cx="12" cy="12" r="3"/><path d="m9 3-1 3-3 1-2 4 2 3 1 4 4 3 3-2 4-1 3-4-2-3-1-4-4-3z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    moon: '<path d="M20 15A8 8 0 0 1 9 4 8.5 8.5 0 1 0 20 15z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    reply: '<path d="M9 5 3 11l6 6M3 11h11a7 7 0 0 1 7 7v2"/>',
    quote: '<path d="M9 6H4v7h5v-2c0 4-2 6-5 7m16-12h-5v7h5v-2c0 4-2 6-5 7"/>',
    edit: '<path d="m14 5 5 5M4 20l1-5L16 4l4 4L9 19l-5 1z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    image:
      '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="2"/><path d="m3 17 6-6 4 4 4-5 4 5"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
    book: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18M12 8h4M12 12h4"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    message:
      '<path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 3-2z"/>',
  };
  const icon = (n) =>
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' +
    (paths[n] || "") +
    "</svg>";
  document
    .querySelectorAll("[data-icon]")
    .forEach((e) => (e.innerHTML = icon(e.dataset.icon)));
  const PALETTE = [
    "#567c6c",
    "#657fa3",
    "#9b7164",
    "#88739b",
    "#b08a4d",
    "#657b87",
    "#a75f79",
    "#49565a",
  ];
  const uid = () =>
    globalThis.crypto?.randomUUID?.() ||
    Date.now().toString(36) + Math.random().toString(36).slice(2);
  const esc = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const validColor = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : PALETTE[0]);
  const validImage = (v) =>
    typeof v === "string" &&
    /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v) &&
    v.length <= 800000;
  const validDate = (v) =>
    Number.isFinite(v) && Math.abs(v) <= 8640000000000000;
  const formatDate = (ms, full = true) =>
    new Intl.DateTimeFormat(
      "ja-JP",
      full
        ? {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          }
        : { hour: "2-digit", minute: "2-digit", hour12: false },
    ).format(ms);
  const dateKey = (ms) => {
    let d = new Date(ms);
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  };
  const formatDay = (ms) => {
    let key = dateKey(ms),
      today = dateKey(Date.now());
    return (
      (key === today ? "今日 · " : "") +
      new Intl.DateTimeFormat("ja-JP", {
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "short",
      }).format(ms)
    );
  };
  const snapshot = (a) => ({
    name: a.name,
    handle: a.handle || "",
    bio: a.bio || "",
    color: validColor(a.color),
    photo: validImage(a.photo) ? a.photo : "",
  });
  const makeProfile = (
    name = "自分",
    handle = "",
    bio = "",
    color = PALETTE[0],
    photo = "",
  ) => ({
    id: uid(),
    name,
    handle,
    bio,
    color: validColor(color),
    photo,
    created: Date.now(),
  });
  const fresh = () => {
    let p = makeProfile();
    return {
      profiles: [p],
      posts: [],
      active: p.id,
      prefs: { theme: "system", sort: "new" },
    };
  };
  function normalizeProfile(p) {
    if (
      !p ||
      typeof p.id !== "string" ||
      !p.id ||
      typeof p.name !== "string" ||
      !p.name.trim() ||
      typeof p.handle !== "string" ||
      typeof p.bio !== "string" ||
      typeof p.color !== "string" ||
      typeof p.photo !== "string" ||
      (p.photo && !validImage(p.photo))
    )
      throw Error("プロフィールの形式が正しくありません。");
    return {
      id: p.id,
      ...snapshot(p),
      created: validDate(p.created) ? p.created : Date.now(),
    };
  }
  function looksMarkdown(body) {
    let s = String(body).replace(/\r\n?/g, "\n");
    return (
      /^(?: {0,3}#{1,6}\s+\S|\s*[-+*]\s+\S|\s*-(?=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])|\s*\d{1,8}[.)]\s+\S|\s*>\s?\S| {0,3}(?:`{3,}|~{3,})|\s*\|.*\|\s*$)/mu.test(
        s,
      ) ||
      /\*\*[^*\n]+\*\*|__[^_\n]+__|~~[^~\n]+~~|`[^`\n]+`|\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)/.test(
        s,
      ) ||
      /\S[^\n]*\n {0,3}(?:={2,}|-{3,})\s*$/m.test(s)
    );
  }
  function normalizeBackup(d) {
    if (!d || !Array.isArray(d.profiles) || !Array.isArray(d.posts))
      throw Error("余白帖のデータ形式ではありません。");
    let ids = new Set(),
      profiles = d.profiles.map((p) => {
        let v = normalizeProfile(p);
        if (ids.has(v.id)) throw Error("プロフィールIDが重複しています。");
        ids.add(v.id);
        return v;
      }),
      pids = new Set();
    let posts = d.posts.map((p) => {
      if (
        !p ||
        typeof p.id !== "string" ||
        !p.id ||
        pids.has(p.id) ||
        typeof p.author !== "string" ||
        !p.author ||
        typeof p.body !== "string" ||
        !validDate(p.created) ||
        !validDate(p.updated) ||
        !["original", "reply", "quote"].includes(p.kind) ||
        !(p.target === null || typeof p.target === "string") ||
        typeof p.saved !== "boolean" ||
        !p.snapshot ||
        typeof p.snapshot.name !== "string" ||
        typeof p.snapshot.handle !== "string" ||
        typeof p.snapshot.bio !== "string" ||
        typeof p.snapshot.color !== "string" ||
        typeof p.snapshot.photo !== "string" ||
        (p.snapshot.photo && !validImage(p.snapshot.photo))
      )
        throw Error("記録の形式が正しくありません。");
      if (p.kind !== "original" && !p.target)
        throw Error("返信・引用先が不正です。");
      pids.add(p.id);
      return {
        id: p.id,
        author: p.author,
        snapshot: snapshot(p.snapshot),
        body: p.body,
        kind: p.kind,
        target: p.kind === "original" ? null : p.target,
        created: p.created,
        updated: p.updated,
        edited: !!p.edited,
        saved: p.saved,
        markdown:
          typeof p.markdown === "boolean" ? p.markdown : looksMarkdown(p.body),
        markdownExplicit: p.markdownExplicit === true,
      };
    });
    let active = profiles.some((p) => p.id === d.active)
      ? d.active
      : profiles[0]?.id || null;
    return {
      profiles,
      posts,
      active,
      prefs: {
        theme: ["light", "dark", "system"].includes(d.prefs?.theme)
          ? d.prefs.theme
          : "system",
        sort: d.prefs?.sort === "old" ? "old" : "new",
      },
    };
  }

  const raw = await invoke("load_journal");
  let state = raw === null ? fresh() : normalizeBackup(JSON.parse(raw));
  let storageFailed = false,
    revision = 0,
    pending = 0,
    queue = Promise.resolve();
  let exporting = false;
  let view = "all",
    filter = "all",
    query = "",
    toastTimer,
    modalReturn = null,
    isDirty = null,
    photoGeneration = 0,
    dialogGeneration = 0;
  const profile = (id) => state.profiles.find((p) => p.id === id),
    post = (id) => state.posts.find((p) => p.id === id),
    current = () => profile(state.active),
    author = (p) => profile(p.author) || p.snapshot;

  function storageStatus() {
    $("storageWarning").hidden = !storageFailed;
    $("deviceStatus").innerHTML =
      '<span class="dot ' +
      (storageFailed ? "error" : "") +
      '"></span><span>' +
      (storageFailed
        ? "未保存・要バックアップ"
        : pending
          ? "保存中…"
          : "この端末だけに保存") +
      "</span>";
  }
  function save(message) {
    const serial = ++revision;
    const data = JSON.stringify({
      format: "yohaku-self-memo",
      version: 1,
      ...state,
    });
    pending++;
    storageStatus();
    // Capture a snapshot per change. A rejected write must not break later retries.
    queue = queue.then(async () => {
      try {
        await invoke("save_journal", { data });
        storageFailed = false;
        if (serial === revision && message) toast(message);
      } catch {
        storageFailed = true;
        if (serial === revision)
          toast(
            "保存できませんでした。再保存するか、JSONでバックアップしてください。",
          );
      } finally {
        pending--;
        storageStatus();
      }
    });
    return queue;
  }
  $("retrySave").onclick = () => save("保存しました");
  // A separate modal keeps both the form DOM and its event handlers intact.
  const prompt = $("leavePrompt");
  let confirming = false;
  async function askBeforeLeaving(title, text, label) {
    if (confirming) return false;
    confirming = true;
    const generation = dialogGeneration;
    try {
      $("leaveTitle").textContent = title;
      $("leaveText").textContent = text;
      $("approveLeave").textContent = label;
      const accepted = await new Promise((resolve) => {
        $("keepEditing").onclick = () => resolve(false);
        $("approveLeave").onclick = () => resolve(true);
        prompt.oncancel = (event) => {
          event.preventDefault();
          resolve(false);
        };
        prompt.onclose = () => { if (!prompt.open) resolve(false); };
        prompt.showModal();
      });
      return accepted === true && generation === dialogGeneration;
    } catch {
      toast("確認画面を開けなかったため、入力内容を保持しました。");
      return false;
    } finally {
      $("keepEditing").onclick = $("approveLeave").onclick = null;
      prompt.oncancel = prompt.onclose = null;
      confirming = false;
      if (prompt.open) prompt.close();
    }
  }
  await win.onCloseRequested(async (event) => {
    if (confirming || pending || exporting) {
      event.preventDefault();
      if (!confirming) toast("処理が終わってからもう一度閉じてください。");
      return;
    }
    const editing = !$("modal").hidden && isDirty !== null;
    if (!editing && !storageFailed) return;
    event.preventDefault();
    const dirty = editing && isDirty();
    if (storageFailed || dirty) {
      const warning = [
        storageFailed && "保存できなかった変更が失われます。",
        dirty && "編集中の内容は保存されません。",
      ].filter(Boolean).join("");
      const approved = await askBeforeLeaving(
        "保存せずに終了しますか？", warning, "保存せず終了",
      );
      if (!approved || pending || exporting) return;
    }
    try {
      await win.destroy();
    } catch {
      toast("終了できませんでした。入力内容は保持されています。");
    }
  });
  function toast(s) {
    clearTimeout(toastTimer);
    $("toast").textContent = s;
    $("toast").hidden = false;
    toastTimer = setTimeout(() => ($("toast").hidden = true), 4400);
  }
  function avatar(a, size = "") {
    let name = a?.name || "?",
      letters = Array.from(name.trim()).slice(0, 2).join("") || "?",
      photo = a?.photo;
    return (
      '<span class="avatar ' +
      size +
      '" style="--avatar:' +
      validColor(a?.color) +
      '" aria-label="' +
      esc(name) +
      'のアイコン">' +
      (validImage(photo) ? '<img src="' + photo + '" alt="">' : esc(letters)) +
      "</span>"
    );
  }
  function handle(a) {
    return a?.handle ? "@" + a.handle.replace(/^@+/, "") : "";
  }
  function applyTheme() {
    let dark =
      state.prefs.theme === "dark" ||
      (state.prefs.theme === "system" &&
        matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    $("themeBtn").innerHTML = icon(dark ? "sun" : "moon");
    $("themeBtn").title = dark ? "ライトモード" : "ダークモード";
    $("themeBtn").setAttribute("aria-label", $("themeBtn").title);
  }
  function chooseActive(id) {
    if (!profile(id)) return;
    state.active = id;
    save("記録者を切り替えました");
    render();
  }
  function navRow(id, label, ic, count) {
    return (
      '<button class="navbtn ' +
      (view === id ? "active" : "") +
      '" data-view="' +
      esc(id) +
      '">' +
      ic +
      '<span class="navname">' +
      esc(label) +
      '</span><span class="navcount">' +
      count +
      "</span></button>"
    );
  }
  function renderNav() {
    $("navigation").innerHTML =
      navRow("all", "タイムライン", icon("home"), state.posts.length) +
      navRow(
        "saved",
        "ブックマーク",
        icon("bookmark"),
        state.posts.filter((p) => p.saved).length,
      );
    $("profileNav").innerHTML = state.profiles
      .map((p) =>
        navRow(
          "profile:" + p.id,
          p.name,
          avatar(p, "small"),
          state.posts.filter((x) => x.author === p.id).length,
        ),
      )
      .join("");
    $("mobileBar")
      .querySelectorAll("[data-view]")
      .forEach((b) => b.classList.toggle("active", b.dataset.view === view));
  }
  function setView(id) {
    view = id;
    query = "";
    filter = "all";
    $("search").value = "";
    render();
    window.scrollTo({ top: 0, behavior: "auto" });
  }
  function filtered() {
    let terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    return state.posts
      .filter(
        (p) =>
          (view === "all" ||
            (view === "saved" ? p.saved : p.author === view.slice(8))) &&
          (filter === "all" || p.kind === filter) &&
          terms.every((t) =>
            [
              p.body,
              author(p).name,
              author(p).handle,
              handle(author(p)),
              dateKey(p.created),
              formatDate(p.created),
            ]
              .join(" ")
              .toLocaleLowerCase()
              .includes(t),
          ),
      )
      .sort((a, b) =>
        state.prefs.sort === "old"
          ? a.created - b.created || a.id.localeCompare(b.id)
          : b.created - a.created || b.id.localeCompare(a.id),
      );
  }
  // Small offline Markdown renderer. Raw HTML and remote images are never rendered.
  function mdInline(input, allowLinks = true, depth = 0) {
    const s = String(input);
    if (depth > 8) return esc(s);
    let out = "",
      i = 0;
    while (i < s.length) {
      const c = s[i];
      if (
        c === "\\" &&
        i + 1 < s.length &&
        /[\\`*_[\]{}()#+.!|>~-]/.test(s[i + 1])
      ) {
        out += esc(s[i + 1]);
        i += 2;
        continue;
      }
      if (c === "`") {
        let count = 1;
        while (s[i + count] === "`") count++;
        let fence = "`".repeat(count),
          end = s.indexOf(fence, i + count);
        if (end >= 0) {
          out += "<code>" + esc(s.slice(i + count, end)) + "</code>";
          i = end + count;
          continue;
        }
      }
      if (c === "[" || (c === "!" && s[i + 1] === "[")) {
        let isImage = c === "!",
          start = i + (isImage ? 2 : 1),
          end = s.indexOf("](", start),
          finish = end >= 0 ? s.indexOf(")", end + 2) : -1;
        if (end >= start && finish >= 0) {
          let label = s.slice(start, end),
            url = s.slice(end + 2, finish).trim();
          if (isImage) {
            out +=
              '<span class="md-image">' +
              esc(label ? "画像: " + label : "画像") +
              "（読み込みなし）</span>";
            i = finish + 1;
            continue;
          }
          if (allowLinks && /^https?:\/\/[^\s<>"']+$/i.test(url)) {
            out +=
              '<span class="md-link-preview" title="' +
              esc(url) +
              '">' +
              mdInline(label, false, depth + 1) +
              "</span>";
            i = finish + 1;
            continue;
          }
          if (!allowLinks && /^https?:\/\/[^\s<>"']+$/i.test(url)) {
            out +=
              '<span class="md-link-preview">' +
              mdInline(label, false, depth + 1) +
              "</span>";
            i = finish + 1;
            continue;
          }
        }
      }
      let marker = s.startsWith("***", i)
        ? "***"
        : s.startsWith("___", i)
          ? "___"
          : s.startsWith("**", i)
            ? "**"
            : s.startsWith("__", i)
              ? "__"
              : s.startsWith("~~", i)
                ? "~~"
                : c === "*" || c === "_"
                  ? c
                  : "";
      if (marker) {
        let end = s.indexOf(marker, i + marker.length);
        if (end > i + marker.length) {
          let inner = mdInline(
              s.slice(i + marker.length, end),
              allowLinks,
              depth + 1,
            ),
            tag =
              marker === "~~" ? "del" : marker.length === 2 ? "strong" : "em";
          out +=
            marker.length === 3
              ? "<strong><em>" + inner + "</em></strong>"
              : "<" + tag + ">" + inner + "</" + tag + ">";
          i = end + marker.length;
          continue;
        }
      }
      // Consume ordinary text in runs to keep the parser linear for long notes.
      let j = i + 1;
      while (j < s.length && !/[\\`[!*_~]/.test(s[j])) j++;
      out += esc(s.slice(i, j));
      i = j;
    }
    return out;
  }
  function mdCells(line) {
    let s = line.trim();
    if (s.startsWith("|")) s = s.slice(1);
    if (s.endsWith("|") && !s.endsWith("\\|")) s = s.slice(0, -1);
    let cells = [],
      part = "";
    for (let i = 0; i < s.length; i++) {
      if (s[i] === "\\" && s[i + 1] === "|") {
        part += "\\|";
        i++;
      } else if (s[i] === "|") {
        cells.push(part.trim());
        part = "";
      } else part += s[i];
    }
    cells.push(part.trim());
    return cells;
  }
  function renderMarkdown(body, allowLinks = true) {
    let lines = String(body).replace(/\r\n?/g, "\n").split("\n"),
      out = [],
      paragraph = [],
      list = null;
    const inline = (s) => mdInline(s, allowLinks);
    const flush = () => {
      if (paragraph.length) {
        out.push("<p>" + inline(paragraph.join("\n")) + "</p>");
        paragraph = [];
      }
    };
    const closeList = () => {
      if (list) {
        out.push("</" + list + ">");
        list = null;
      }
    };
    const openList = (type, start = 1) => {
      flush();
      if (list !== type) {
        closeList();
        list = type;
        out.push(
          "<" +
            type +
            (type === "ol" && start !== 1 ? ' start="' + start + '"' : "") +
            ">",
        );
      }
    };
    for (let i = 0; i < lines.length; i++) {
      let line = lines[i],
        m;
      if ((m = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/))) {
        flush();
        closeList();
        let code = [],
          f = m[1][0],
          length = m[1].length;
        i++;
        while (
          i < lines.length &&
          !new RegExp("^ {0,3}" + f + "{" + length + ",}\\s*$").test(lines[i])
        )
          code.push(lines[i++]);
        out.push("<pre><code>" + esc(code.join("\n")) + "</code></pre>");
        continue;
      }
      if (!line.trim()) {
        flush();
        closeList();
        continue;
      }
      if (
        i + 1 < lines.length &&
        line.includes("|") &&
        lines[i + 1].includes("|")
      ) {
        let head = mdCells(line),
          rule = mdCells(lines[i + 1]);
        if (
          head.length > 1 &&
          head.length === rule.length &&
          rule.every((c) => /^:?-{3,}:?$/.test(c))
        ) {
          flush();
          closeList();
          let aligns = rule.map((c) =>
            c.startsWith(":") && c.endsWith(":")
              ? "center"
              : c.endsWith(":")
                ? "right"
                : "left",
          );
          out.push(
            '<div class="md-tablewrap"><table><thead><tr>' +
              head
                .map(
                  (v, j) =>
                    '<th style="text-align:' +
                    aligns[j] +
                    '">' +
                    inline(v) +
                    "</th>",
                )
                .join("") +
              "</tr></thead><tbody>",
          );
          i += 2;
          while (
            i < lines.length &&
            lines[i].trim() &&
            lines[i].includes("|")
          ) {
            let cells = mdCells(lines[i]);
            if (cells.length !== head.length) break;
            out.push(
              "<tr>" +
                cells
                  .map(
                    (v, j) =>
                      '<td style="text-align:' +
                      aligns[j] +
                      '">' +
                      inline(v) +
                      "</td>",
                  )
                  .join("") +
                "</tr>",
            );
            i++;
          }
          i--;
          out.push("</tbody></table></div>");
          continue;
        }
      }
      if ((m = line.match(/^ {0,3}(#{1,6})\s+(.+)$/))) {
        flush();
        closeList();
        let level = m[1].length;
        out.push(
          "<h" +
            level +
            ">" +
            inline(m[2].replace(/\s+#+\s*$/, "")) +
            "</h" +
            level +
            ">",
        );
        continue;
      }
      if (
        i + 1 < lines.length &&
        line.trim() &&
        !/^\s*(?:[-+*]\s|\d+[.)]\s|>|#)/.test(line) &&
        /^ {0,3}(?:={2,}|-{3,})\s*$/.test(lines[i + 1])
      ) {
        flush();
        closeList();
        let level = lines[++i].trim()[0] === "=" ? 1 : 2;
        out.push(
          "<h" + level + ">" + inline(line.trim()) + "</h" + level + ">",
        );
        continue;
      }
      if (/^ {0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
        flush();
        closeList();
        out.push("<hr>");
        continue;
      }
      if ((m = line.match(/^\s*[-+*]\s+\[([ xX])\]\s+(.*)$/))) {
        openList("ul");
        out.push(
          '<li class="md-task"><span class="md-check" aria-label="' +
            (m[1] === " " ? "未完了" : "完了") +
            '">' +
            (m[1] === " " ? "☐" : "☑") +
            "</span> " +
            inline(m[2]) +
            "</li>",
        );
        continue;
      }
      if (
        (m =
          line.match(/^\s*[-+*]\s+(.*)$/) ||
          line.match(
            /^\s*-(?=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])(.*)$/u,
          ))
      ) {
        openList("ul");
        out.push("<li>" + inline(m[1]) + "</li>");
        continue;
      }
      if ((m = line.match(/^\s*(\d{1,8})[.)]\s+(.*)$/))) {
        openList("ol", Number(m[1]));
        out.push("<li>" + inline(m[2]) + "</li>");
        continue;
      }
      closeList();
      if ((m = line.match(/^\s*>\s?(.*)$/))) {
        flush();
        let block = [m[1]];
        while (
          i + 1 < lines.length &&
          (m = lines[i + 1].match(/^\s*>\s?(.*)$/))
        ) {
          block.push(m[1]);
          i++;
        }
        out.push("<blockquote>" + inline(block.join("\n")) + "</blockquote>");
        continue;
      }
      paragraph.push(line);
    }
    flush();
    closeList();
    return out.join("") || '<p class="md-empty">まだ本文がありません。</p>';
  }

  function quoteCard(target) {
    let t = post(target);
    if (!t)
      return '<div class="quote-missing">引用元の記録は削除されています。</div>';
    let a = author(t);
    return (
      '<button class="quote-card" data-action="thread" data-id="' +
      esc(t.id) +
      '" title="引用元の記録を開く"><div class="quote-head">' +
      avatar(a, "small") +
      "<strong>" +
      esc(a.name) +
      "</strong><time>" +
      esc(formatDate(t.created)) +
      '</time></div><div class="quote-text' +
      (t.markdown ? " md-content" : "") +
      '">' +
      (t.markdown ? renderMarkdown(t.body, false) : esc(t.body)) +
      "</div></button>"
    );
  }
  function modeButton(p) {
    let suggestion = !p.markdown && looksMarkdown(p.body);
    return (
      '<button class="md-state ' +
      (p.markdown ? "on" : suggestion ? "suggested" : "") +
      '" type="button" data-action="toggle-md" data-id="' +
      esc(p.id) +
      '" aria-pressed="' +
      String(!!p.markdown) +
      '" aria-label="' +
      (p.markdown ? "テキスト表示に切り替える" : "Markdown表示に切り替える") +
      '" title="' +
      (p.markdown ? "クリックで原文を表示" : "クリックでMarkdown表示") +
      '">' +
      (p.markdown ? "Markdown" : "テキスト") +
      "</button>"
    );
  }
  function markdownCandidates() {
    return state.posts.filter(
      (p) => !p.markdown && !p.markdownExplicit && looksMarkdown(p.body),
    );
  }
  function updateMarkdownSuggestion() {
    let items = markdownCandidates();
    $("mdMigration").hidden = items.length === 0;
    $("mdMigrationText").textContent =
      items.length + "件の既存記録にMarkdownの書式が見つかりました。";
  }
  function toggleMarkdown(id, returnThread = null) {
    let p = post(id);
    if (!p) return;
    p.markdown = !p.markdown;
    p.markdownExplicit = true;
    save(p.markdown ? "Markdownで表示します" : "原文を表示します");
    render();
    if (returnThread && post(returnThread)) thread(returnThread);
  }
  function migrateMarkdown() {
    let items = markdownCandidates();
    if (!items.length) {
      toast("切り替え対象の記録はありません");
      return;
    }
    if (!showDialog(
      "既存記録の表示形式",
      "<p>" +
        items.length +
        '件の記録をMarkdown表示に切り替えます。本文・投稿日時・プロフィール・返信関係は変更しません。</p><p>投稿の「Markdown／テキスト」ボタンで、いつでも原文に戻せます。</p><div class="modal-actions"><button class="secondary" id="mdMigrationCancel">キャンセル</button><button class="primary" id="mdMigrationConfirm">切り替える</button></div>',
    )) return;
    $("mdMigrationCancel").onclick = () => closeDialog(true);
    $("mdMigrationConfirm").onclick = () => {
      items.forEach((p) => {
        p.markdown = true;
        p.markdownExplicit = true;
      });
      save(items.length + "件をMarkdown表示にしました");
      closeDialog(true);
      render();
    };
  }
  function action(ic, label, act, id, extra = "", pressed = null) {
    return (
      '<button class="action ' +
      extra +
      '" data-action="' +
      act +
      '" data-id="' +
      esc(id) +
      '" title="' +
      esc(label) +
      '" aria-label="' +
      esc(label) +
      '"' +
      (pressed === null ? "" : ' aria-pressed="' + pressed + '"') +
      ">" +
      icon(ic) +
      '<span class="' +
      (["edit", "delete", "copy"].includes(act) ? "wide-label" : "") +
      '">' +
      esc(label) +
      "</span></button>"
    );
  }
  function postCard(p) {
    let a = author(p),
      t = post(p.target),
      replies = state.posts.filter(
        (x) => x.kind === "reply" && x.target === p.id,
      ).length;
    let info =
      p.kind === "reply"
        ? '<div class="reply-line">' +
          icon("reply") +
          (t
            ? '<button data-action="thread" data-id="' +
              esc(t.id) +
              '">' +
              esc(author(t).name) +
              " への返信</button>"
            : "<span>削除された記録への返信</span>") +
          "</div>"
        : "";
    return (
      '<article class="post">' +
      info +
      '<header class="posthead">' +
      avatar(a) +
      '<div class="postwho"><div class="name">' +
      esc(a.name) +
      (handle(a) ? '<span class="handle">' + esc(handle(a)) + "</span>" : "") +
      '</div><div class="posttime"><time datetime="' +
      new Date(p.created).toISOString() +
      '">' +
      esc(formatDate(p.created)) +
      "</time>" +
      (p.edited ? " · 編集済み" : "") +
      (!profile(p.author) ? " · 削除済みプロフィール" : "") +
      modeButton(p) +
      '</div></div><button class="iconbtn" data-action="thread" data-id="' +
      esc(p.id) +
      '" title="記録の詳細" aria-label="記録の詳細">' +
      icon("chevron") +
      '</button></header><div class="postcontent' +
      (p.markdown ? " md-content" : "") +
      '">' +
      (p.markdown ? renderMarkdown(p.body) : esc(p.body)) +
      "</div>" +
      (p.kind === "quote" ? quoteCard(p.target) : "") +
      '<footer class="postactions">' +
      action("reply", replies ? "返信 " + replies : "返信", "reply", p.id) +
      action("quote", "引用", "quote", p.id) +
      action(
        "bookmark",
        p.saved ? "保存済み" : "保存",
        "save",
        p.id,
        p.saved ? "on" : "",
        p.saved,
      ) +
      action("copy", "コピー", "copy", p.id) +
      action("edit", "編集", "edit", p.id, "end") +
      action("trash", "削除", "delete", p.id, "delete") +
      "</footer></article>"
    );
  }
  function renderFeed() {
    updateMarkdownSuggestion();
    let arr = filtered();
    $("scopeExport").hidden = !view.startsWith("profile:");
    $("viewTitle").textContent =
      view === "all"
        ? "タイムライン"
        : view === "saved"
          ? "ブックマーク"
          : profile(view.slice(8))?.name || "プロフィール";
    $("viewSub").textContent =
      arr.length.toLocaleString() + "件の記録" + (query ? " · 検索結果" : "");
    $("tabs")
      .querySelectorAll("[data-filter]")
      .forEach((b) => {
        b.classList.toggle("active", b.dataset.filter === filter);
        b.setAttribute("aria-pressed", String(b.dataset.filter === filter));
      });
    if (!arr.length) {
      let isEmpty = !state.posts.length;
      $("timeline").innerHTML =
        '<div class="empty"><div class="emptyicon">' +
        icon(view === "saved" ? "bookmark" : query ? "search" : "write") +
        "</div><h2>" +
        (query
          ? "一致する記録がありません"
          : view === "saved"
            ? "保存した記録はここに"
            : isEmpty
              ? "今日のことを、少しだけ。"
              : "まだ記録がありません") +
        "</h2><p>" +
        (query
          ? "別の言葉で検索してください。"
          : view === "saved"
            ? "記録の保存ボタンから追加できます。"
            : "自分のためのタイムラインを始めましょう。") +
        "</p>" +
        (!query && view !== "saved"
          ? '<button class="primary" data-action="new">' +
            icon("plus") +
            "最初の記録を書く</button>"
          : "") +
        "</div>";
      return;
    }
    let prev = "";
    $("timeline").innerHTML = arr
      .map((p) => {
        let key = dateKey(p.created),
          group =
            key !== prev
              ? '<div class="day">' + esc(formatDay(p.created)) + "</div>"
              : "";
        prev = key;
        return group + postCard(p);
      })
      .join("");
  }
  function renderSide() {
    let a = current();
    $("quickAvatar").innerHTML = avatar(a || { name: "?", color: PALETTE[0] });
    $("quickWrite").textContent = a
      ? a.name + " として記録する…"
      : "プロフィールを作成して記録する…";
    $("currentCard").innerHTML =
      '<div class="sideheading"><span>現在の記録者</span><button class="iconbtn" data-action="manage" aria-label="プロフィール管理" title="プロフィール管理">' +
      icon("users") +
      "</button></div>" +
      (a
        ? '<div class="profilecard">' +
          avatar(a, "large") +
          '<div class="who"><div class="name">' +
          esc(a.name) +
          "</div>" +
          (handle(a)
            ? '<span class="handle">' + esc(handle(a)) + "</span>"
            : "") +
          "</div></div>" +
          (a.bio ? '<p class="bio">' + esc(a.bio) + "</p>" : "") +
          '<label class="profile-select"><span>切り替え</span><select id="currentSelect" aria-label="現在の記録者">' +
          state.profiles
            .map(
              (p) =>
                '<option value="' +
                esc(p.id) +
                '" ' +
                (p.id === a.id ? "selected" : "") +
                ">" +
                esc(p.name) +
                "</option>",
            )
            .join("") +
          '</select></label><button class="sidebutton" data-action="edit-profile" data-id="' +
          esc(a.id) +
          '">プロフィールを編集</button><button class="sidebutton" data-action="export-profile" data-id="' +
          esc(a.id) +
          '">' +
          icon("download") +
          " コピー・書き出し</button>"
        : '<p class="bio">記録者を追加してください。</p><button class="sidebutton" data-action="new-profile">プロフィールを作成</button>');
    $("stats").innerHTML =
      '<div class="stat"><strong>' +
      state.posts.length.toLocaleString() +
      '</strong><small>全記録</small></div><div class="stat"><strong>' +
      state.profiles.length.toLocaleString() +
      "</strong><small>プロフィール</small></div>";
    $("todayStats").textContent =
      "今日の記録 " +
      state.posts.filter((p) => dateKey(p.created) === dateKey(Date.now()))
        .length +
      " 件";
  }
  function render() {
    if (view.startsWith("profile:") && !profile(view.slice(8))) view = "all";
    renderNav();
    renderFeed();
    renderSide();
    storageStatus();
    $("sort").value = state.prefs.sort;
  }
  const background = [document.querySelector("#journal > .layout"), $("mobileBar")];
  function setBackgroundInert(value) {
    for (const area of background) area.inert = value;
  }
  function showDialog(title, html, options = {}) {
    // Only a completed save or an explicit close may release an editor.
    if (confirming || (!$("modal").hidden && isDirty !== null)) return false;
    if ($("modal").hidden) modalReturn = document.activeElement;
    isDirty = options.isDirty || null;
    let generation = ++dialogGeneration;
    $("dialog").dataset.thread = "";
    $("dialog").classList.toggle("wide", !!options.wide);
    $("dialog").innerHTML =
      '<header class="dialoghead"><h2 id="dialogTitle">' +
      esc(title) +
      '</h2><button class="iconbtn" id="modalClose" title="閉じる" aria-label="閉じる">' +
      icon("close") +
      "</button></header>" +
      html;
    setBackgroundInert(true);
    $("modal").hidden = false;
    document.body.style.overflow = "hidden";
    $("modalClose").onclick = () => closeDialog();
    setTimeout(() => {
      if (!confirming && !$("modal").hidden && generation === dialogGeneration)
        (
          (options.focus && $(options.focus)) ||
          $("dialog").querySelector(
            "input:not([type=hidden]),textarea,select,button",
          )
        )?.focus();
    }, 0);
    return true;
  }
  async function closeDialog(force = false) {
    if (confirming || $("modal").hidden) return;
    if (!force && isDirty && isDirty()) {
      const approved = await askBeforeLeaving(
        "変更を破棄しますか？",
        $("profileForm") ? "プロフィールの変更は保存されません。" : "編集中の記録は保存されません。",
        "破棄する",
      );
      if (!approved) return;
    }
    photoGeneration++;
    dialogGeneration++;
    isDirty = null;
    $("modal").hidden = true;
    setBackgroundInert(false);
    document.body.style.overflow = "";
    if (modalReturn?.isConnected) modalReturn.focus();
    modalReturn = null;
  }
  function confirmDialog(title, text, fn, label = "削除する") {
    if (!showDialog(
      title,
      "<p>" +
        esc(text) +
        '</p><div class="modal-actions"><button class="secondary" id="cancelAction">キャンセル</button><button class="danger" id="confirmAction">' +
        esc(label) +
        "</button></div>",
    )) return;
    $("cancelAction").onclick = () => closeDialog(true);
    $("confirmAction").onclick = () => {
      closeDialog(true);
      fn();
    };
  }
  $("modal").onclick = (e) => {
    if (e.target === $("modal")) closeDialog();
  };
  function localDateTime(ms) {
    let d = new Date(ms);
    return (
      dateKey(ms) +
      "T" +
      String(d.getHours()).padStart(2, "0") +
      ":" +
      String(d.getMinutes()).padStart(2, "0")
    );
  }
  function makePost(
    a,
    body,
    kind = "original",
    target = null,
    created = Date.now(),
    markdown = true,
  ) {
    return {
      id: uid(),
      author: a.id,
      snapshot: snapshot({ ...a, photo: "" }),
      body,
      kind,
      target,
      created,
      updated: created,
      edited: false,
      saved: false,
      markdown: !!markdown,
      markdownExplicit: true,
    };
  }
  function headingEdit(value, a, b, level) {
    value = String(value);
    let start = a > 0 ? value.lastIndexOf("\n", a - 1) + 1 : 0,
      last = b > a ? b - 1 : b;
    let end = value.indexOf("\n", last);
    if (end < 0) end = value.length;
    let old = value.slice(start, end),
      prefix = "#".repeat(level) + " ",
      lines = old.split("\n"),
      formatted = lines
        .map((line) => prefix + line.replace(/^ {0,3}#{1,6}(?:[ \t]+|$)/, ""))
        .join("\n");
    if (a !== b)
      return {
        start,
        end,
        formatted,
        selectionStart: start,
        selectionEnd: start + formatted.length,
      };
    let previous = lines[0].match(/^ {0,3}#{1,6}(?:[ \t]+|$)/)?.[0].length || 0,
      caret = Math.max(prefix.length, a - start - previous + prefix.length);
    return {
      start,
      end,
      formatted,
      selectionStart: start + Math.min(caret, formatted.length),
      selectionEnd: start + Math.min(caret, formatted.length),
    };
  }
  function composer(
    kind = "original",
    target = null,
    edit = null,
    returnThread = null,
  ) {
    let old = edit ? post(edit) : null;
    if (edit && !old) return;
    if (!old && !state.profiles.length) {
      profileEditor(null, () => composer(kind, target, null, returnThread));
      return;
    }
    let a = old ? author(old) : current() || state.profiles[0],
      mode = old ? old.kind : kind,
      link = old ? old.target : target,
      initialBody = old?.body || "",
      initialTime = old
        ? localDateTime(old.created)
        : localDateTime(Date.now());
    let initialId = old?.author || a.id,
      initialMarkdown = old ? old.markdown === true : true;
    let markdownMode = initialMarkdown,
      previewMode = false;
    let context =
      mode === "original"
        ? ""
        : mode === "quote"
          ? '<div class="field-label">引用元</div>' + quoteCard(link)
          : '<div class="field-label">返信先</div>' + quoteCard(link);
    if (!showDialog(
      old
        ? "記録を編集"
        : mode === "reply"
          ? "返信を書く"
          : mode === "quote"
            ? "引用する"
            : "新しい記録",
      '<form id="composeForm" novalidate><div class="compose-author"><span id="composeAvatar">' +
        avatar(a) +
        '</span><label><span class="field-label">投稿プロフィール</span><select id="composeAccount" aria-label="投稿プロフィール" ' +
        (old ? "disabled" : "") +
        ">" +
        (old
          ? '<option value="' +
            esc(old.author) +
            '">' +
            esc(a.name) +
            "</option>"
          : state.profiles
              .map(
                (p) =>
                  '<option value="' +
                  esc(p.id) +
                  '" ' +
                  (p.id === initialId ? "selected" : "") +
                  ">" +
                  esc(p.name) +
                  (handle(p) ? " " + esc(handle(p)) : "") +
                  "</option>",
              )
              .join("")) +
        "</select></label></div>" +
        (context ? '<div class="compose-context">' + context + "</div>" : "") +
        '<div class="compose-mode"><div class="compose-tabs" role="group" aria-label="編集表示"><button type="button" id="editTab" class="on" aria-pressed="true">編集</button><button type="button" id="previewTab" aria-pressed="false">プレビュー</button></div><label class="md-switch" title="タイムラインでもMarkdownとして表示"><input type="checkbox" id="markdownToggle" ' +
        (initialMarkdown ? "checked" : "") +
        '>Markdownモード</label></div><div class="md-toolbar" id="mdToolbar" aria-label="Markdown書式"><button type="button" data-md="h1" title="大見出し（H1）" aria-label="大見出し H1">H1</button><button type="button" data-md="h2" title="中見出し（H2）" aria-label="中見出し H2">H2</button><button type="button" data-md="h3" title="小見出し（H3）" aria-label="小見出し H3">H3</button><button type="button" data-md="bold" title="太字"><b>B</b></button><button type="button" data-md="italic" title="斜体"><i>I</i></button><button type="button" data-md="strike" title="取り消し線"><s>S</s></button><span class="sep"></span><button type="button" data-md="list" title="リスト">• リスト</button><button type="button" data-md="task" title="チェックリスト">☐</button><button type="button" data-md="quote" title="引用">❯</button><button type="button" data-md="code" title="コード"> &lt;/&gt; </button><button type="button" data-md="link" title="リンク">リンク</button><button type="button" data-md="table" title="表">表</button></div><label class="visually-hidden" for="composeBody">記録本文</label><textarea id="composeBody" class="compose-body" placeholder="思ったことを、自由に…" required>' +
        '</textarea><div id="composePreview" class="compose-preview md-content" hidden></div><div class="compose-bottom"><label class="field"><span>記録日時</span><input id="composeTime" type="datetime-local" required value="' +
        esc(initialTime) +
        '"></label><span id="composeChars" class="chars">' +
        Array.from(initialBody).length +
        ' 文字</span></div><div id="composeError" class="formerror" role="alert"></div><div class="modal-actions"><button type="button" class="secondary" id="cancelCompose">キャンセル</button><button type="submit" class="primary" id="submitCompose">' +
        (old ? "変更を保存" : "記録する") +
        "</button></div></form>",
      {
        focus: "composeBody",
        isDirty: () => {
          return $("composeBody").value !== initialEditorValue ||
            $("composeTime").value !== initialTime ||
            $("composeAccount").value !== initialId ||
            markdownMode !== initialMarkdown;
        },
      },
    )) return;
    // HTML parsing drops a first newline. Assign through the DOM instead.
    $("composeBody").value = initialBody;
    const initialEditorValue = $("composeBody").value;
    function refreshMode() {
      let edit = $("composeBody"),
        pv = $("composePreview");
      edit.hidden = previewMode;
      pv.hidden = !previewMode;
      $("mdToolbar").hidden = previewMode || !markdownMode;
      $("editTab").classList.toggle("on", !previewMode);
      $("previewTab").classList.toggle("on", previewMode);
      $("editTab").setAttribute("aria-pressed", String(!previewMode));
      $("previewTab").setAttribute("aria-pressed", String(previewMode));
      if (previewMode) {
        pv.classList.toggle("md-content", markdownMode);
        pv.classList.toggle("plain", !markdownMode);
        if (markdownMode) pv.innerHTML = renderMarkdown(edit.value, false);
        else pv.textContent = edit.value || "まだ本文がありません。";
      }
    }
    $("markdownToggle").onchange = (e) => {
      markdownMode = e.target.checked;
      refreshMode();
    };
    $("editTab").onclick = () => {
      previewMode = false;
      refreshMode();
      $("composeBody").focus();
    };
    $("previewTab").onclick = () => {
      previewMode = true;
      refreshMode();
    };
    $("mdToolbar").onmousedown = (e) => {
      if (e.target.closest("[data-md]")) e.preventDefault();
    };
    $("mdToolbar").onclick = (e) => {
      let b = e.target.closest("[data-md]");
      if (!b) return;
      let el = $("composeBody"),
        a = el.selectionStart,
        bp = el.selectionEnd,
        sel = el.value.slice(a, bp),
        kind = b.dataset.md;
      let wraps = {
          bold: ["**", "**", "太字"],
          italic: ["*", "*", "斜体"],
          strike: ["~~", "~~", "取り消し線"],
          code: ["`", "`", "コード"],
          link: ["[", "](https://example.com)", "リンク"],
        },
        prefix = { heading: "## ", list: "- ", task: "- [ ] ", quote: "> " };
      if (/^h[123]$/.test(kind) || kind === "heading") {
        let change = headingEdit(
          el.value,
          a,
          bp,
          kind === "heading" ? 2 : Number(kind[1]),
        );
        el.setRangeText(change.formatted, change.start, change.end, "end");
        el.setSelectionRange(change.selectionStart, change.selectionEnd);
      } else if (wraps[kind]) {
        let [l, r, f] = wraps[kind];
        el.setRangeText(l + (sel || f) + r, a, bp, "end");
        el.setSelectionRange(a + l.length, a + l.length + (sel || f).length);
      } else if (prefix[kind]) {
        let start = el.value.lastIndexOf("\n", a - 1) + 1,
          end = el.value.indexOf("\n", bp);
        if (end < 0) end = el.value.length;
        el.setRangeText(
          el.value
            .slice(start, end)
            .split("\n")
            .map((v) => prefix[kind] + v)
            .join("\n"),
          start,
          end,
          "end",
        );
      } else if (kind === "table") {
        el.setRangeText(
          "\n| 項目 | 内容 |\n| --- | --- |\n|  |  |\n",
          a,
          bp,
          "end",
        );
      }
      el.focus();
      $("composeChars").textContent =
        Array.from(el.value).length.toLocaleString() + " 文字";
      $("composeError").textContent = "";
    };
    refreshMode();
    $("composeAccount").onchange = (e) => {
      $("composeAvatar").innerHTML = avatar(profile(e.target.value));
    };
    $("composeBody").oninput = (e) => {
      $("composeChars").textContent =
        Array.from(e.target.value).length.toLocaleString() + " 文字";
      $("composeError").textContent = "";
    };
    $("cancelCompose").onclick = () => closeDialog();
    $("composeForm").onsubmit = (e) => {
      e.preventDefault();
      let value = $("composeBody").value;
      if (!value.trim()) {
        previewMode = false;
        refreshMode();
        $("composeError").textContent = "本文を入力してください。";
        $("composeBody").focus();
        return;
      }
      let time = $("composeTime").value,
        created =
          time === initialTime
            ? old
              ? old.created
              : Date.now()
            : new Date(time).getTime();
      if (!validDate(created)) {
        $("composeError").textContent = "日時を確認してください。";
        return;
      }
      if (old) {
        // Keep original line endings on metadata-only changes.
        old.body = value === initialEditorValue ? initialBody : value;
        old.markdown = markdownMode;
        old.markdownExplicit = true;
        old.created = created;
        old.updated = Date.now();
        old.edited = true;
      } else {
        let person = profile($("composeAccount").value);
        if (!person) {
          $("composeError").textContent = "プロフィールを選択してください。";
          return;
        }
        let p = makePost(person, value, mode, link, created, markdownMode);
        state.posts.push(p);
        state.active = person.id;
        if (
          view === "saved" ||
          (view.startsWith("profile:") && view !== "profile:" + person.id)
        )
          view = "all";
        filter = "all";
        query = "";
        $("search").value = "";
      }
      save(old ? "記録を更新しました" : "記録を保存しました");
      closeDialog(true);
      render();
      if (returnThread && post(returnThread)) thread(returnThread);
    };
    let ctx = $("dialog").querySelector(".compose-context");
    if (ctx) {
      ctx.querySelectorAll("button").forEach((b) => {
        b.disabled = true;
        b.setAttribute("aria-disabled", "true");
      });
      ctx.addEventListener("click", (e) => {
        if (e.target.closest("[data-action]")) {
          e.preventDefault();
          e.stopPropagation();
        }
      });
    }
  }
  function profileEditor(id = null, onDone = null) {
    let old = id ? profile(id) : null;
    if (id && !old) return;
    let form = {
      name: old?.name || "",
      handle: old?.handle || "",
      bio: old?.bio || "",
      color: old?.color || PALETTE[state.profiles.length % PALETTE.length],
      photo: old?.photo || "",
    };
    let original = JSON.stringify(form),
      loading = false,
      request = ++photoGeneration;
    if (!showDialog(
      old ? "プロフィール編集" : "新しいプロフィール",
      '<form id="profileForm"><div class="profileedit"><span id="avatarPreview">' +
        avatar(
          { name: form.name || "名前", color: form.color, photo: form.photo },
          "large",
        ) +
        '</span><div><div class="photoactions"><label class="file-label">' +
        icon("image") +
        ' 写真を選ぶ<input type="file" id="avatarFile" accept="image/png,image/jpeg,image/webp,image/gif"></label><button type="button" class="secondary" id="removePhoto">写真を外す</button></div><p style="margin:6px 0 0;font-size:11px">写真なしでも名前からアイコンを作成します。</p></div></div><label class="field"><span>表示名（必須）</span><input id="profileName" type="text" maxlength="80" required placeholder="例：自分" value="' +
        esc(form.name) +
        '" autocomplete="off"></label><label class="field"><span>アカウント名（任意）</span><input id="profileHandle" type="text" maxlength="80" placeholder="例：personal" value="' +
        esc(form.handle) +
        '" autocomplete="off"></label><label class="field"><span>プロフィール（任意）</span><textarea id="profileBio" maxlength="2000" placeholder="自己紹介・この記録の用途">' +
        '</textarea></label><div class="field"><span>アイコンの背景色</span><div class="swatches" id="swatches">' +
        PALETTE.map(
          (c, i) =>
            '<button type="button" class="swatch ' +
            (c === form.color ? "selected" : "") +
            '" style="--swatch:' +
            c +
            '" data-color="' +
            c +
            '" aria-label="色 ' +
            (i + 1) +
            '" aria-pressed="' +
            (c === form.color) +
            '"></button>',
        ).join("") +
        '</div></div><div id="profileError" class="formerror" role="alert"></div><div class="modal-actions"><button type="button" class="secondary" id="cancelProfile">キャンセル</button><button type="submit" class="primary" id="submitProfile">保存する</button></div></form>',
      {
        focus: "profileName",
        isDirty: () => loading || JSON.stringify(form) !== original,
      },
    )) return;
    $("profileBio").value = form.bio;
    function refresh() {
      $("avatarPreview").innerHTML = avatar(
        { name: form.name || "名前", color: form.color, photo: form.photo },
        "large",
      );
      $("removePhoto").disabled = !form.photo;
      $("swatches")
        .querySelectorAll("[data-color]")
        .forEach((b) => {
          b.classList.toggle("selected", b.dataset.color === form.color);
          b.setAttribute(
            "aria-pressed",
            String(b.dataset.color === form.color),
          );
        });
    }
    $("profileName").oninput = (e) => {
      form.name = e.target.value;
      refresh();
    };
    $("profileHandle").oninput = (e) => {
      form.handle = e.target.value;
    };
    $("profileBio").oninput = (e) => {
      form.bio = e.target.value;
    };
    $("swatches").onclick = (e) => {
      let b = e.target.closest("[data-color]");
      if (b) {
        form.color = b.dataset.color;
        refresh();
      }
    };
    $("removePhoto").onclick = () => {
      photoGeneration++;
      request = photoGeneration;
      loading = false;
      form.photo = "";
      $("submitProfile").disabled = false;
      $("profileError").textContent = "";
      refresh();
    };
    $("avatarFile").onchange = async (e) => {
      let file = e.target.files[0];
      e.target.value = "";
      if (!file) return;
      request = ++photoGeneration;
      let token = request;
      loading = true;
      $("submitProfile").disabled = true;
      $("profileError").textContent = "写真を処理中…";
      try {
        let data = await resizeAvatar(file);
        if (token !== photoGeneration || !$("profileForm")) return;
        form.photo = data;
        $("profileError").textContent = "";
        refresh();
      } catch (err) {
        if (token === photoGeneration && $("profileError"))
          $("profileError").textContent = err.message;
      } finally {
        if (token === photoGeneration && $("submitProfile")) {
          loading = false;
          $("submitProfile").disabled = false;
        }
      }
    };
    $("cancelProfile").onclick = () => closeDialog();
    $("profileForm").onsubmit = (e) => {
      e.preventDefault();
      if (loading) return;
      let name = form.name.trim();
      if (!name) {
        $("profileError").textContent = "表示名を入力してください。";
        $("profileName").focus();
        return;
      }
      let h = form.handle.trim().replace(/^@+/, "");
      let v = {
        name,
        handle: h,
        bio: form.bio,
        color: form.color,
        photo: form.photo,
      };
      if (old) Object.assign(old, v);
      else {
        let p = makeProfile(v.name, v.handle, v.bio, v.color, v.photo);
        state.profiles.push(p);
        state.active = p.id;
      }
      save(old ? "プロフィールを更新しました" : "プロフィールを追加しました");
      closeDialog(true);
      render();
      if (onDone) onDone();
    };
    refresh();
  }
  function resizeAvatar(file) {
    return new Promise((resolve, reject) => {
      if (
        !["image/png", "image/jpeg", "image/webp", "image/gif"].includes(
          file.type,
        )
      )
        return reject(Error("JPEG・PNG・WebP・GIFの画像を選択してください。"));
      if (file.size > 20 * 1024 * 1024)
        return reject(Error("20MB以下の画像を選択してください。"));
      let url = URL.createObjectURL(file),
        img = new Image();
      img.onload = () => {
        try {
          if (!img.naturalWidth || !img.naturalHeight)
            throw Error("画像を読み込めませんでした。");
          let canvas = document.createElement("canvas");
          canvas.width = 256;
          canvas.height = 256;
          let ctx = canvas.getContext("2d"),
            s = Math.min(img.naturalWidth, img.naturalHeight);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, 256, 256);
          ctx.drawImage(
            img,
            (img.naturalWidth - s) / 2,
            (img.naturalHeight - s) / 2,
            s,
            s,
            0,
            0,
            256,
            256,
          );
          let data = canvas.toDataURL("image/jpeg", 0.86);
          if (!validImage(data)) throw Error("画像を保存できませんでした。");
          resolve(data);
        } catch (e) {
          reject(e);
        } finally {
          URL.revokeObjectURL(url);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(Error("画像を読み込めませんでした。"));
      };
      img.src = url;
    });
  }
  function manage() {
    let list = state.profiles
      .map(
        (a) =>
          '<div class="profile-row">' +
          avatar(a) +
          '<div class="who"><div class="name">' +
          esc(a.name) +
          '</div><span class="handle">' +
          esc(handle(a)) +
          (state.active === a.id ? " · 現在の記録者" : "") +
          '</span></div><button class="secondary" data-action="switch" data-id="' +
          esc(a.id) +
          '" ' +
          (state.active === a.id ? "disabled" : "") +
          '>切替</button><button class="secondary" data-action="view-profile" data-id="' +
          esc(a.id) +
          '">記録</button><button class="secondary" data-action="export-profile" data-id="' +
          esc(a.id) +
          '">出力</button><button class="secondary" data-action="edit-profile" data-id="' +
          esc(a.id) +
          '">編集</button><button class="danger" data-action="delete-profile" data-id="' +
          esc(a.id) +
          '">削除</button></div>',
      )
      .join("");
    if (!showDialog(
      "プロフィール管理",
      (list || "<p>プロフィールがありません。</p>") +
        '<p>プロフィールはログイン用アカウントではありません。削除しても、その名前で書いた記録は残ります。</p><div class="modal-actions"><button class="secondary" id="closeManage">閉じる</button><button class="primary" data-action="new-profile">' +
        icon("plus") +
        "追加する</button></div>",
    )) return;
    $("closeManage").onclick = () => closeDialog(true);
  }
  function deleteProfile(id) {
    let a = profile(id);
    if (!a) return;
    let count = state.posts.filter((p) => p.author === id).length;
    confirmDialog(
      "プロフィールを削除",
      a.name +
        " を削除します。" +
        count +
        "件の記録は名前と文字アイコンを残して保持します。プロフィール画像は削除されます。",
      () => {
        let copy = snapshot({ ...a, photo: "" });
        state.posts.forEach((p) => {
          if (p.author === id) p.snapshot = { ...copy };
        });
        state.profiles = state.profiles.filter((p) => p.id !== id);
        if (state.active === id) state.active = state.profiles[0]?.id || null;
        save("プロフィールを削除しました");
        render();
        manage();
      },
    );
  }
  function thread(id) {
    let p = post(id);
    if (!p) return;
    let visited = new Set([id]),
      descendants = [],
      queue = [id];
    while (queue.length) {
      let parent = queue.shift();
      let children = state.posts
        .filter(
          (x) =>
            x.kind === "reply" && x.target === parent && !visited.has(x.id),
        )
        .sort((a, b) => a.created - b.created);
      for (let c of children) {
        visited.add(c.id);
        descendants.push(c);
        queue.push(c.id);
      }
    }
    let ancestor = p.kind === "reply" && p.target ? post(p.target) : null;
    let html =
      (ancestor
        ? '<div class="thread-head">返信元</div>' + quoteCard(ancestor.id)
        : "") +
      postCard(p) +
      '<div class="thread-head">返信 ' +
      descendants.length +
      " 件</div>" +
      (descendants.length
        ? descendants
            .map((c) => '<div class="thread-reply">' + postCard(c) + "</div>")
            .join("")
        : '<div class="empty-mini">返信はまだありません。</div>');
    if (!showDialog("記録の詳細", html, { wide: true })) return;
    $("dialog").dataset.thread = id;
  }
  function deletePost(id, returnThread = null) {
    let p = post(id);
    if (!p) return;
    confirmDialog(
      "記録を削除",
      "この記録を完全に削除します。返信・引用した他の記録は残りますが、元の記録は表示されなくなります。",
      () => {
        state.posts = state.posts.filter((x) => x.id !== id);
        save("記録を削除しました");
        render();
        if (returnThread && post(returnThread)) thread(returnThread);
      },
    );
  }

  async function download(name, data) {
    if (exporting) return;
    exporting = true;
    try {
      const written = await invoke("export_file", { name, data });
      toast(written ? "書き出しました" : "書き出しをキャンセルしました");
    } catch (error) {
      toast("書き出せませんでした。" + String(error));
    } finally {
      exporting = false;
    }
  }
  function backup() {
    download(
      "yohaku-backup-" + dateKey(Date.now()) + ".json",
      JSON.stringify(
        {
          format: "yohaku-self-memo",
          version: 1,
          exportedAt: new Date().toISOString(),
          ...state,
        },
        null,
        2,
      ),
    );
  }
  function accountLabel(a) {
    return a.name + (handle(a) ? " (" + handle(a) + ")" : "");
  }
  function typeLabel(p) {
    return p.kind === "reply" ? " · 返信" : p.kind === "quote" ? " · 引用" : "";
  }
  function safeFilename(name) {
    return (
      String(name || "記録")
        .replace(/[\\/:*?"<>|\x00-\x1f]/g, "_")
        .replace(/^\.+|\.+$/g, "")
        .slice(0, 70) || "記録"
    );
  }
  function mdMeta(v) {
    return String(v)
      .replace(/[\r\n]+/g, " ")
      .replace(/[\\`*_[\]{}()#+.!|>~-]/g, "\\$&")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
  function noteText(p) {
    return (
      "【" +
      formatDate(p.created) +
      "】 " +
      accountLabel(author(p)) +
      typeLabel(p) +
      "\n" +
      p.body
    );
  }
  function sortedPosts(id = null) {
    return state.posts
      .filter((p) => id === null || p.author === id)
      .slice()
      .sort((a, b) => a.created - b.created || a.id.localeCompare(b.id));
  }
  function memoExport(id = null, markdown = true) {
    const a = id !== null ? profile(id) : null,
      ps = sortedPosts(id),
      name = a ? accountLabel(a) : "全記録";
    if (!markdown)
      return (
        name +
        " — 余白帖\n\n" +
        ps.map(noteText).join("\n\n————————————\n\n") +
        "\n"
      );
    return (
      "# " +
      mdMeta(name) +
      " — 余白帖\n\n" +
      ps
        .map(
          (p) =>
            "## " +
            mdMeta(
              formatDate(p.created) +
                " — " +
                accountLabel(author(p)) +
                typeLabel(p),
            ) +
            "\n\n" +
            p.body +
            "\n",
        )
        .join("\n---\n\n") +
      "\n"
    );
  }
  async function copyText(value) {
    const generation = dialogGeneration;
    let text = String(value);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        toast("コピーしました");
        return true;
      }
    } catch (e) {}
    if (generation !== dialogGeneration || confirming) return false;
    let previous = document.activeElement,
      el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.cssText =
      "position:fixed;top:0;left:0;opacity:0;width:1px;height:1px";
    document.body.append(el);
    el.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
    } finally {
      el.remove();
      previous?.focus();
    }
    if (ok) {
      toast("コピーしました");
      return true;
    }
    if (!showDialog(
      "手動でコピー",
      '<p>自動コピーが許可されていません。下のテキストを選択してコピーしてください。</p><textarea class="manual-copy" id="manualCopy" aria-label="コピーする内容" readonly>' +
        '</textarea><div class="modal-actions"><button class="primary" id="selectCopy">すべて選択</button><button class="secondary" id="closeCopy">閉じる</button></div>',
      { focus: "manualCopy" },
    )) return false;
    $("manualCopy").value = text;
    $("selectCopy").onclick = () => $("manualCopy").select();
    $("closeCopy").onclick = () => closeDialog(true);
    $("manualCopy").select();
    return false;
  }
  function copyNote(id) {
    let p = post(id);
    if (!p) return;
    let a = author(p);
    if (!showDialog(
      "記録をコピー",
      '<div class="copy-summary"><div class="posttime">' +
        esc(formatDate(p.created)) +
        '</div><div class="name">' +
        esc(accountLabel(a)) +
        '</div><div class="copy-preview">' +
        esc(p.body) +
        '</div></div><div class="setting-row"><div><strong>日時・アカウント名・本文</strong><small>記録をそのまま貼り付けられます</small></div><button class="primary" id="copyComplete">コピー</button></div><div class="setting-row"><div><strong>本文のみ</strong><small>Markdownの原文を保持</small></div><button class="secondary" id="copyBody">コピー</button></div><div class="setting-row"><div><strong>日時のみ</strong></div><button class="secondary" id="copyDate">コピー</button></div><div class="setting-row"><div><strong>アカウント名のみ</strong></div><button class="secondary" id="copyName">コピー</button></div><div class="modal-actions"><button class="secondary" id="closeCopyNote">閉じる</button></div>',
    )) return;
    $("copyComplete").onclick = () => copyText(noteText(p));
    $("copyBody").onclick = () => copyText(p.body);
    $("copyDate").onclick = () => copyText(formatDate(p.created));
    $("copyName").onclick = () => copyText(accountLabel(a));
    $("closeCopyNote").onclick = () => closeDialog(true);
  }
  function backupAccount(id) {
    let a = profile(id);
    if (!a) return;
    let data = {
      format: "yohaku-profile",
      version: 1,
      exportedAt: new Date().toISOString(),
      profiles: [a],
      posts: sortedPosts(id),
      active: a.id,
    };
    download(
      "yohaku-" +
        safeFilename(a.name) +
        "-backup-" +
        dateKey(Date.now()) +
        ".json",
      JSON.stringify(data, null, 2),
    );
  }
  function exportMemo(id = null, markdown = true) {
    let a = id === null ? null : profile(id);
    if (id !== null && !a) return;
    download(
      "yohaku-" +
        safeFilename(a?.name || "all") +
        "-" +
        dateKey(Date.now()) +
        (markdown ? ".md" : ".txt"),
      memoExport(id, markdown),
    );
  }
  function exportScope(id = null) {
    let a = id === null ? null : profile(id);
    if (id !== null && !a) return;
    let count = sortedPosts(id).length;
    if (!showDialog(
      a ? a.name + " の記録を書き出す" : "全記録を書き出す",
      '<div class="scope-summary">' +
        (a ? avatar(a, "large") : icon("book")) +
        "<div><strong>" +
        esc(a ? accountLabel(a) : "すべてのプロフィール") +
        '</strong><div class="posttime">' +
        count +
        ' 件 · 古い順</div></div></div><div class="setting-row"><div><strong>日時・名前付きメモ</strong><small>Markdown形式の全記録をクリップボードへ</small></div><button class="secondary" id="scopeCopy">コピー</button></div><div class="setting-row"><div><strong>Markdownファイル</strong><small>投稿本文と日時・名前を保持</small></div><button class="secondary" id="scopeMD">.md</button></div><div class="setting-row"><div><strong>テキストファイル</strong><small>他のメモ帳でも利用できます</small></div><button class="secondary" id="scopeTXT">.txt</button></div><div class="setting-row"><div><strong>JSONバックアップ</strong><small>' +
        (a
          ? "このプロフィール・写真・記録のみ"
          : "すべてのプロフィール・写真・記録") +
        '</small></div><button class="primary" id="scopeJSON">JSON</button></div>' +
        (a
          ? "<p>他のプロフィールの投稿は含まれません。別プロフィールへの返信・引用は参照先がない環境では元の記録を表示できません。</p>"
          : "") +
        '<div class="modal-actions"><button class="secondary" id="closeScope">閉じる</button></div>',
    )) return;
    $("scopeCopy").onclick = () => copyText(memoExport(id, true));
    $("scopeMD").onclick = () => exportMemo(id, true);
    $("scopeTXT").onclick = () => exportMemo(id, false);
    $("scopeJSON").onclick = () => (a ? backupAccount(id) : backup());
    $("closeScope").onclick = () => closeDialog(true);
  }
  function mergeAccount(next) {
    let a = next.profiles[0];
    if (!profile(a.id)) state.profiles.push(a);
    let ids = new Set(state.posts.map((p) => p.id)),
      added = 0;
    for (let p of next.posts) {
      if (!ids.has(p.id)) {
        state.posts.push(p);
        ids.add(p.id);
        added++;
      }
    }
    state.active = a.id;
    return added;
  }

  function exportText() {
    exportMemo(null, false);
  }
  function settings() {
    if (!showDialog(
      "設定・バックアップ",
      '<div class="setting-row"><div><strong>外観</strong><small>ライト・ダークモード</small></div><select id="themeSelect" aria-label="外観"><option value="system">端末設定</option><option value="light">ライト</option><option value="dark">ダーク</option></select></div><div class="setting-row"><div><strong>バックアップ</strong><small>全記録・プロフィール・写真</small></div><button class="secondary" id="doBackup">JSON</button></div><div class="setting-row"><div><strong>バックアップから復元</strong><small>全体復元またはプロフィール単位の追加</small></div><button class="secondary" id="doImport">復元</button></div><div class="setting-row"><div><strong>全記録の書き出し</strong><small>コピー・Markdown・TXT・JSON</small></div><button class="secondary" id="doText">書き出す</button></div><div class="setting-row"><div><strong>ショートカット</strong><small>Ctrl / Cmd + K：検索、Ctrl / Cmd + Enter：投稿、Esc：閉じる</small></div></div><p>記録はアプリ専用フォルダーの journal.json に保存します。暗号化・同期は行いません。バックアップにも本文と写真が含まれます。保管場所にご注意ください。</p><p>外部の画像は読み込まず、リンクは文字として表示します。</p><p>余白帖 v0.1.2 · Linux</p><div class="modal-actions"><button class="primary" id="closeSettings">閉じる</button></div>',
    )) return;
    $("themeSelect").value = state.prefs.theme;
    $("themeSelect").onchange = (e) => {
      state.prefs.theme = e.target.value;
      applyTheme();
      save();
    };
    $("doBackup").onclick = backup;
    $("doImport").onclick = () => {
      chooserGeneration = dialogGeneration;
      $("importFile").click();
    };
    $("doText").onclick = () => exportScope();
    $("closeSettings").onclick = () => closeDialog(true);
  }
  let chooserGeneration = null, importNumber = 0;
  $("importFile").oncancel = () => { chooserGeneration = null; };
  $("importFile").onchange = async (e) => {
    const origin = chooserGeneration ?? dialogGeneration;
    chooserGeneration = null;
    let file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const request = ++importNumber;
      const stale = () => origin !== dialogGeneration || isDirty !== null || confirming;
      const abort = () => toast("画面が変わったため復元を中止しました。必要ならもう一度選択してください。");
      if (stale()) return abort();
      const raw = await file.text();
      if (request !== importNumber) return;
      if (stale()) return abort();
      let data = JSON.parse(raw);
      if (
        !["yohaku-self-memo", "yohaku-profile"].includes(data.format) ||
        data.version !== 1
      )
        throw Error("余白帖のバックアップファイルを選択してください。");
      let next = normalizeBackup(data);
      if (data.format === "yohaku-profile") {
        if (
          next.profiles.length !== 1 ||
          next.posts.some((p) => p.author !== next.profiles[0].id)
        )
          throw Error("プロフィール単位のバックアップ内容が不正です。");
        let a = next.profiles[0];
        if (!showDialog(
          "プロフィールを取り込む",
          "<p>" +
            esc(a.name) +
            " のプロフィールと " +
            next.posts.length +
            '件の記録を取り込みます。現在の記録は削除しません。同じIDのプロフィールや投稿は既存データを保持します。</p><div class="modal-actions"><button class="secondary" id="cancelMerge">キャンセル</button><button class="primary" id="confirmMerge">追加する</button></div>',
        )) return;
        $("cancelMerge").onclick = () => closeDialog(true);
        $("confirmMerge").onclick = () => {
          let count = mergeAccount(next);
          save(count + "件の記録を追加しました");
          closeDialog(true);
          setView("profile:" + a.id);
        };
        return;
      }
      if (!showDialog(
        "バックアップから復元",
        "<p>" +
          next.profiles.length +
          "件のプロフィール、" +
          next.posts.length +
          '件の記録が見つかりました。復元すると、現在の記録とプロフィールはすべて置き換わります。先に現在のバックアップを保存できます。</p><div class="modal-actions"><button class="secondary" id="beforeRestore">現在のデータを保存</button><button class="secondary" id="cancelRestore">キャンセル</button><button class="danger" id="confirmRestore">置き換えて復元</button></div>',
      )) return;
      $("beforeRestore").onclick = backup;
      $("cancelRestore").onclick = () => closeDialog(true);
      $("confirmRestore").onclick = () => {
        state = next;
        view = "all";
        filter = "all";
        query = "";
        $("search").value = "";
        save("バックアップを復元しました");
        applyTheme();
        closeDialog(true);
        render();
      };
    } catch (err) {
      toast("復元できません: " + err.message);
    }
  };
  function act(e) {
    let b = e.target.closest("[data-action]");
    if (!b || b.disabled) return;
    let p = post(b.dataset.id),
      id = b.dataset.id,
      returnThread = b.closest("#dialog") ? $("dialog").dataset.thread : null;
    switch (b.dataset.action) {
      case "new":
        composer();
        break;
      case "new-profile":
        profileEditor();
        break;
      case "edit-profile":
        profileEditor(id);
        break;
      case "delete-profile":
        deleteProfile(id);
        break;
      case "manage":
        manage();
        break;
      case "export-profile":
        exportScope(id);
        break;
      case "copy":
        if (p) copyNote(id);
        break;
      case "toggle-md":
        if (p) toggleMarkdown(id, returnThread);
        break;
      case "switch":
        chooseActive(id);
        manage();
        break;
      case "view-profile":
        closeDialog(true);
        setView("profile:" + id);
        break;
      case "thread":
        if (p) thread(id);
        break;
      case "reply":
        if (p) composer("reply", id, null, returnThread);
        break;
      case "quote":
        if (p) composer("quote", id, null, returnThread);
        break;
      case "edit":
        if (p) composer(p.kind, p.target, id, returnThread);
        break;
      case "save":
        if (p) {
          p.saved = !p.saved;
          save(
            p.saved
              ? "ブックマークに保存しました"
              : "ブックマークを解除しました",
          );
          render();
          if (returnThread && post(returnThread)) thread(returnThread);
        }
        break;
      case "delete":
        if (p) deletePost(id, returnThread);
        break;
    }
  }
  document.addEventListener("click", act);
  ["newPost", "quickWrite", "quickPost", "mobileNew"].forEach(
    (id) => ($(id).onclick = () => composer()),
  );
  ["manageProfiles", "mobileManage", "mobileProfiles"].forEach(
    (id) => ($(id).onclick = manage),
  );
  ["settings", "mobileSettings"].forEach((id) => ($(id).onclick = settings));
  $("addProfile").onclick = () => profileEditor();
  $("mdMigrationButton").onclick = migrateMarkdown;
  $("scopeExport").onclick = () =>
    exportScope(view.startsWith("profile:") ? view.slice(8) : null);
  $("emergencyBackup").onclick = backup;
  $("themeBtn").onclick = () => {
    state.prefs.theme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme();
    save();
  };
  $("search").oninput = (e) => {
    query = e.target.value;
    renderFeed();
  };
  $("sort").onchange = (e) => {
    state.prefs.sort = e.target.value;
    save();
    renderFeed();
  };
  $("tabs").onclick = (e) => {
    let b = e.target.closest("[data-filter]");
    if (b) {
      filter = b.dataset.filter;
      renderFeed();
    }
  };
  ["navigation", "profileNav", "mobileBar"].forEach(
    (id) =>
      ($(id).onclick = (e) => {
        let b = e.target.closest("[data-view]");
        if (b) setView(b.dataset.view);
      }),
  );
  $("currentCard").onchange = (e) => {
    if (e.target.id === "currentSelect") chooseActive(e.target.value);
  };
  matchMedia("(prefers-color-scheme: dark)").addEventListener(
    "change",
    applyTheme,
  );
  document.addEventListener("keydown", (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    if (confirming) {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") e.preventDefault();
      return;
    }
    if (e.key === "Escape" && !$("modal").hidden) {
      e.preventDefault();
      closeDialog();
      return;
    }
    if (e.key === "Tab" && !$("modal").hidden) {
      let items = Array.from(
        $("dialog").querySelectorAll("button,input,textarea,select,[tabindex]"),
      ).filter((x) => !x.disabled && x.getClientRects().length);
      // A title click can leave focus on the document instead of a button.
      if (!items.includes(document.activeElement)) {
        e.preventDefault();
        $("modalClose").focus();
        return;
      }
      if (
        items.length &&
        ((e.shiftKey && document.activeElement === items[0]) ||
          (!e.shiftKey && document.activeElement === items.at(-1)))
      ) {
        e.preventDefault();
        (e.shiftKey ? items.at(-1) : items[0]).focus();
      }
      return;
    }
    if (!(e.ctrlKey || e.metaKey)) return;
    if (e.key.toLowerCase() === "k" && $("modal").hidden) {
      e.preventDefault();
      $("search").focus();
    }
    if (e.key === "Enter" && !$("modal").hidden && $("composeForm")) {
      e.preventDefault();
      $("composeForm").requestSubmit();
    }
  });
  applyTheme();
  render();
  if (raw === null) await save();
  $("startup").hidden = true;
  $("journal").hidden = false;
}
start().catch((error) => {
  document.getElementById("startupMessage").textContent =
    "記録を開けませんでした。既存ファイルは上書きしていません。\n" +
    String(error) +
    "\n\n保存先は通常 ~/.local/share/com.naomina121.yohaku/ です。ファイルが壊れている場合は、アプリを閉じ、journal.json を別の場所へ退避してから再起動し、設定からバックアップを復元してください。";
});

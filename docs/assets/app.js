(function(){
  const REPO = "https://github.com/xushan628/github-free-guide";
  document.getElementById("repo").href = REPO;

      const DATA = window.__D;

  // ---- 分类数与精选项目数由数据实时统计，分片增删无需再改本页 ----
  (function () {
    const g = document.getElementById("stat-groups");
    const p = document.getElementById("stat-projects");
    if (g) g.textContent = DATA.length;
    if (p) p.textContent = DATA.reduce((s, d) => s + (Array.isArray(d.items) ? d.items.length : 0), 0);
  })();

  // ---- 数据集数量来自生成块（scripts/sync_atlas.py 写入），保证与 datasets.json 不漂移 ----
  (function () {
    let rows = [];
    try { rows = JSON.parse(document.getElementById("atlas-datasets").textContent.trim() || "[]"); } catch (e) { rows = []; }
    const el = document.getElementById("stat-datasets");
    if (el && Array.isArray(rows) && rows.length) el.textContent = rows.length;
  })();

  const grid = document.getElementById("grid");
  const pills = document.getElementById("pills");
  const q = document.getElementById("q");
  let activeCat = "全部";

  const cats = ["全部", ...new Set(DATA.map(d => d.cat))];
  cats.forEach(c => {
    const b = document.createElement("button");
    b.className = "pill" + (c === "全部" ? " on" : "");
    b.textContent = c;
    b.onclick = () => {
      activeCat = c;
      [...pills.children].forEach(x => x.classList.toggle("on", x.textContent === c));
      render();
    };
    pills.appendChild(b);
  });

  function esc(s){ return String(s).replace(/[&<>"]/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m])); }

  function render(){
    const kw = q.value.trim().toLowerCase();
    const rows = DATA.filter(d => {
      if (activeCat !== "全部" && d.cat !== activeCat) return false;
      if (!kw) return true;
      return (d.title + d.desc + d.cat + d.tags.join(" ")).toLowerCase().includes(kw);
    });
    if (!rows.length){
      grid.innerHTML = '<div class="empty">没有匹配的结果，换个关键词试试。</div>';
      return;
    }
    grid.innerHTML = rows.map(d => `
      <article class="card">
        <span class="no">${d.no}</span>
        <h3>${d.icon} ${esc(d.title)}</h3>
        <p>${esc(d.desc)}</p>
        <div class="tags">${d.tags.map(t => `<span class="tag${/MIT|ISC|OFL|免|0 元|已下载/.test(t) ? " free" : ""}">${esc(t)}</span>`).join("")}</div>
        ${Array.isArray(d.items) && d.items.length ? `<ul class="ds">${d.items.map(it => `<li><a href="${esc(it.repo_url)}" target="_blank" rel="noopener">${esc(it.name)}</a>${it.cn?`<span class="cn">${esc(it.cn)}</span>`:""}<span class="rt"><a class="dl" href="${esc(it.dl||it.repo_url+'/releases')}" target="_blank" rel="noopener" title="${it.ver?('下载 '+esc(it.ver)):'去 Releases 页'}">下载</a><span class="lic">${esc(it.license)}</span>${it.use?`<span class="use">${esc(it.use)}</span>`:""}</span></li>`).join("")}</ul>` : ""}
        <div class="links">${d.links.map(([t,u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join("")}</div>
      </article>`).join("");
  }

  // 第 9 类由数据块生成、在第 10 类之后 push，这里按编号统一排序
  DATA.sort((a, b) => Number(a.no) - Number(b.no));

  q.addEventListener("input", render);
  render();
})();

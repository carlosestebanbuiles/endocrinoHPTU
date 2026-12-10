// Lecturas recomendadas: lee datos/radar.json (lo escribe la skill radar-a-sitio).
(function () {
  const app = document.getElementById("radar-app");
  if (!app) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const mesFmt = new Intl.DateTimeFormat("es-CO", { month: "long", year: "numeric" });
  const mes = (iso) => { const [y, m] = String(iso || "").split("-").map(Number); return y && m ? mesFmt.format(new Date(y, m - 1, 1)) : "Sin fecha"; };
  fetch("datos/radar.json").then((r) => r.json()).then((d) => {
    const xs = (d.articulos || []).slice().sort((a, b) => String(b.seleccion || "").localeCompare(String(a.seleccion || "")));
    if (!xs.length) { app.innerHTML = '<p class="opacity-75">La primera selección se publicará pronto.</p>'; return; }
    const temas = [...new Set(xs.flatMap((a) => a.temas || []))].sort();
    const grupos = {};
    xs.forEach((a) => { const k = mes(a.seleccion); (grupos[k] = grupos[k] || []).push(a); });
    app.innerHTML = `
      <div class="d-flex flex-wrap gap-2 mb-3">
        <select id="radar-tema" class="form-select" style="max-width:320px"><option value="">Todos los temas</option>${temas.map((t) => `<option>${esc(t)}</option>`).join("")}</select>
        <input id="radar-q" class="form-control" style="max-width:320px" type="search" placeholder="Buscar en título o síntesis">
      </div>
      <div id="radar-list">${Object.entries(grupos).map(([g, as]) => `
        <section class="radar-mes"><h2 class="h4">Selección de ${esc(g)}</h2>
        ${as.map((a) => `<div class="session radar-item" data-temas="${esc((a.temas || []).join("|"))}" data-txt="${esc([a.titulo, a.sintesis, a.comentario, a.revista].join(" ").toLowerCase())}">
          <div class="fw-semibold"><a href="${esc(a.enlace)}" target="_blank" rel="noopener">${esc(a.titulo)}</a></div>
          <div class="small opacity-75">${esc(a.revista)}${a.fecha ? " · " + esc(a.fecha.slice(0, 4)) : ""}${a.autores ? " · " + esc(a.autores) : ""}</div>
          <div class="mt-1">${(a.temas || []).map((t) => `<span class="badge text-bg-light border me-1">${esc(t)}</span>`).join("")}${a.tipo ? `<span class="badge text-bg-light border">${esc(a.tipo)}</span>` : ""}</div>
          ${a.sintesis ? `<p class="mt-2 mb-1">${esc(a.sintesis)}</p>` : ""}
          ${a.comentario ? `<p class="mb-0 small"><i class="bi bi-chat-quote"></i> <b>Por qué leerlo:</b> ${esc(a.comentario)}</p>` : ""}
        </div>`).join("")}</section>`).join("")}</div>`;
    const filtrar = () => {
      const t = app.querySelector("#radar-tema").value, q = app.querySelector("#radar-q").value.trim().toLowerCase();
      app.querySelectorAll(".radar-item").forEach((el) => {
        el.hidden = (t && !el.dataset.temas.split("|").includes(t)) || (q && !el.dataset.txt.includes(q));
      });
      app.querySelectorAll(".radar-mes").forEach((s) => { s.hidden = ![...s.querySelectorAll(".radar-item")].some((e) => !e.hidden); });
    };
    app.querySelector("#radar-tema").addEventListener("change", filtrar);
    app.querySelector("#radar-q").addEventListener("input", filtrar);
  }).catch(() => { app.innerHTML = '<p class="opacity-75">No se pudieron cargar las lecturas. Intenta recargar la página.</p>'; });
})();

const STORAGE_KEY = "k3lk-github-data-v1";
const SESSION_KEY = "k3lk-github-session-v1";

const seed = {
  apd: [
    { id: "APD-001", nama: "Full Body Harness", merk: "Petzl", tipe: "Newton", serial: "SN-001", tahun: 2025, exp: "2028-12-31", kondisi: "Baik", unit: "UPT Madiun" },
    { id: "APD-002", nama: "Tester Tegangan", merk: "Fluke", tipe: "17B+", serial: "SN-002", tahun: 2024, exp: "2027-06-30", kondisi: "Baik", unit: "ULTG Madiun" }
  ],
  ba: [],
  pembukuan: []
};

let data = loadData();
let route = "dashboard";

function loadData() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(seed);
  } catch {
    return structuredClone(seed);
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}

function setSession(session) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
}

function renderLogin() {
  document.querySelector(".sidebar").hidden = true;
  document.querySelector("main").style.marginLeft = "0";
  document.querySelector("#content").innerHTML = `
    <div class="login-wrap">
      <form id="loginForm" class="login-card">
        <div class="brand-mark">K3</div>
        <h1>Masuk Portal K3LK</h1>
        <p>Versi lokal GitHub tanpa Sheets dan Drive.</p>
        <div class="field"><label for="loginName">Nama</label><input id="loginName" required autocomplete="username"></div>
        <div class="field"><label for="loginRole">Role</label>
          <select id="loginRole"><option value="root">Root</option><option value="staff">Staff</option></select>
        </div>
        <button class="btn" type="submit">Masuk</button>
      </form>
    </div>`;
  document.querySelector("#loginForm").addEventListener("submit", event => {
    event.preventDefault();
    const nama = document.querySelector("#loginName").value.trim();
    if (!nama) return;
    setSession({ nama, role: document.querySelector("#loginRole").value });
    location.reload();
  });
}

function renderShell() {
  document.querySelector(".sidebar").hidden = false;
  document.querySelector("main").style.marginLeft = "";
  const session = getSession();
  document.querySelector("#activeUser").textContent = `${session.nama} · ${session.role}`;
  document.querySelector("#logoutBtn").hidden = false;
  document.querySelector("#nav").innerHTML = `
    <button class="nav-item ${route === "dashboard" ? "active" : ""}" data-route="dashboard">Beranda</button>
    <button class="nav-item ${route === "apd" ? "active" : ""}" data-route="apd">Inventaris APD</button>
    <button class="nav-item ${route === "ba" ? "active" : ""}" data-route="ba">Berita Acara</button>
    <button class="nav-item ${route === "pembukuan" ? "active" : ""}" data-route="pembukuan">Pembukuan</button>
    <button class="nav-item ${route === "github" ? "active" : ""}" data-route="github">Sinkronisasi GitHub</button>`;
  document.querySelectorAll(".nav-item").forEach(button => button.addEventListener("click", () => {
    route = button.dataset.route;
    document.querySelector(".sidebar").classList.remove("open");
    render();
  }));
  document.querySelector("#logoutBtn").onclick = () => { setSession(null); location.reload(); };
}

function expired(date) {
  return date && new Date(date + "T23:59:59") < new Date();
}

function dashboard() {
  const expiredCount = data.apd.filter(item => expired(item.exp)).length;
  document.querySelector("#content").innerHTML = `
    <div class="grid grid-4">
      <div class="kpi"><small>Jumlah APD</small><strong>${data.apd.length}</strong></div>
      <div class="kpi"><small>APD Expired</small><strong>${expiredCount}</strong></div>
      <div class="kpi"><small>Berita Acara</small><strong>${data.ba.length}</strong></div>
      <div class="kpi"><small>Transaksi</small><strong>${data.pembukuan.length}</strong></div>
    </div>
    <div class="card" style="margin-top:16px">
      <h2>Status Penyimpanan</h2>
      <p class="notice">Data aktif tersimpan di browser. Gunakan halaman Sinkronisasi GitHub untuk mengekspor atau memperbarui JSON repository.</p>
    </div>`;
}

function apdPage() {
  document.querySelector("#content").innerHTML = `
    <div class="card">
      <div class="toolbar">
        <h2>Inventaris APD</h2>
        <button id="addApd" class="btn">Tambah APD</button>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>ID</th><th>Nama</th><th>Merk/Tipe</th><th>Serial</th><th>Unit</th><th>Exp</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>${data.apd.map((item, index) => `
          <tr><td>${esc(item.id)}</td><td>${esc(item.nama)}</td><td>${esc(item.merk)} ${esc(item.tipe)}</td><td>${esc(item.serial)}</td><td>${esc(item.unit)}</td><td>${esc(item.exp)}</td>
          <td><span class="badge ${expired(item.exp) ? "expired" : ""}">${expired(item.exp) ? "Expired" : esc(item.kondisi)}</span></td>
          <td class="actions"><button data-edit="${index}" title="Edit">Edit</button><button data-delete="${index}" title="Hapus">Hapus</button></td></tr>`).join("")}</tbody>
      </table></div>
    </div>`;
  document.querySelector("#addApd").onclick = () => openApdForm();
  document.querySelectorAll("[data-edit]").forEach(button => button.onclick = () => openApdForm(Number(button.dataset.edit)));
  document.querySelectorAll("[data-delete]").forEach(button => button.onclick = () => {
    if (confirm("Hapus data APD ini?")) {
      data.apd.splice(Number(button.dataset.delete), 1);
      saveData(); apdPage();
    }
  });
}

function openApdForm(index) {
  const item = index === undefined ? {} : data.apd[index];
  document.querySelector("#content").innerHTML = `
    <div class="card">
      <h2>${index === undefined ? "Tambah" : "Edit"} APD</h2>
      <form id="apdForm">
        <div class="grid grid-2">
          <div class="field"><label>ID</label><input name="id" required value="${esc(item.id || "")}"></div>
          <div class="field"><label>Nama Barang</label><input name="nama" required value="${esc(item.nama || "")}"></div>
          <div class="field"><label>Merk</label><input name="merk" value="${esc(item.merk || "")}"></div>
          <div class="field"><label>Tipe</label><input name="tipe" value="${esc(item.tipe || "")}"></div>
          <div class="field"><label>Serial Number</label><input name="serial" value="${esc(item.serial || "")}"></div>
          <div class="field"><label>Tahun</label><input name="tahun" type="number" value="${esc(item.tahun || new Date().getFullYear())}"></div>
          <div class="field"><label>Tanggal Expired</label><input name="exp" type="date" value="${esc(item.exp || "")}"></div>
          <div class="field"><label>Kondisi</label><select name="kondisi"><option>Baik</option><option>Rusak</option><option>Expired</option></select></div>
          <div class="field"><label>Unit</label><input name="unit" value="${esc(item.unit || "")}"></div>
        </div>
        <div class="actions"><button class="btn" type="submit">Simpan</button><button id="cancelApd" class="btn secondary" type="button">Batal</button></div>
      </form>
    </div>`;
  document.querySelector("[name=kondisi]").value = item.kondisi || "Baik";
  document.querySelector("#cancelApd").onclick = apdPage;
  document.querySelector("#apdForm").onsubmit = event => {
    event.preventDefault();
    const form = new FormData(event.target);
    const saved = Object.fromEntries(form.entries());
    saved.tahun = Number(saved.tahun);
    if (index === undefined) data.apd.push(saved);
    else data.apd[index] = saved;
    saveData(); apdPage();
  };
}

function baPage() {
  document.querySelector("#content").innerHTML = `
    <div class="card"><h2>Berita Acara</h2><p class="notice">Modul berita acara siap diperluas dengan data JSON dan lampiran file GitHub Releases/LFS.</p></div>`;
}

function accountingPage() {
  document.querySelector("#content").innerHTML = `
    <div class="card"><h2>Pembukuan</h2><p class="notice">Modul pembukuan siap diperluas menggunakan <code>data/pembukuan.json</code>.</p></div>`;
}

function githubPage() {
  const payload = JSON.stringify(data.apd, null, 2);
  document.querySelector("#content").innerHTML = `
    <div class="card">
      <h2>Sinkronisasi GitHub</h2>
      <p>Versi ini tidak menyimpan data rahasia atau mengirim file ke Google Sheets/Drive. Gunakan GitHub sebagai sumber data.</p>
      <div class="grid grid-2">
        <button id="exportBtn" class="btn">Unduh data/apd.json</button>
        <button id="resetBtn" class="btn danger">Pulihkan data awal</button>
      </div>
      <div class="field" style="margin-top:16px"><label>Pratinjau data/apd.json</label><textarea readonly>${esc(payload)}</textarea></div>
    </div>`;
  document.querySelector("#exportBtn").onclick = () => {
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = "apd.json"; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  document.querySelector("#resetBtn").onclick = () => {
    if (confirm("Pulihkan semua data ke data awal?")) {
      data = structuredClone(seed); saveData(); render();
    }
  };
}

function render() {
  const session = getSession();
  if (!session) return renderLogin();
  renderShell();
  if (route === "dashboard") dashboard();
  if (route === "apd") apdPage();
  if (route === "ba") baPage();
  if (route === "pembukuan") accountingPage();
  if (route === "github") githubPage();
}

document.querySelector("#menuBtn").onclick = () => document.querySelector(".sidebar").classList.toggle("open");

async function initialize() {
  if (!localStorage.getItem(STORAGE_KEY)) {
    try {
      const response = await fetch("data/apd.json");
      if (response.ok) {
        const apd = await response.json();
        data = { apd, ba: [], pembukuan: [] };
      }
    } catch {
      data = structuredClone(seed);
    }
  }
  render();
}

initialize();

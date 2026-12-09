const STORAGE_KEY = "betalapor-demo-reports-v1";

const initialReports = [
  { id: "BL-2025-031", location: "Jl. Diponegoro, Ahusen", district: "Sirimau", date: "18 Jun 2025", volume: "Besar", status: "Menunggu", description: "Tumpukan sampah di dekat saluran air.", type: "Campuran", priority: "Tinggi" },
  { id: "BL-2025-030", location: "Jl. Sultan Babullah, Honipopu", district: "Sirimau", date: "18 Jun 2025", volume: "Sedang", status: "Diproses", description: "Sampah rumah tangga di sisi jalan.", type: "Rumah tangga", priority: "Sedang" },
  { id: "BL-2025-029", location: "Jl. Kakialy, Wainitu", district: "Nusaniwe", date: "17 Jun 2025", volume: "Kecil", status: "Selesai", description: "Sampah plastik dekat halte.", type: "Plastik", priority: "Rendah" },
  { id: "BL-2025-028", location: "Jl. Wolter Monginsidi, Lateri", district: "Baguala", date: "17 Jun 2025", volume: "Besar", status: "Menunggu", description: "Tumpukan sampah dekat pasar.", type: "Campuran", priority: "Tinggi" },
  { id: "BL-2025-027", location: "Jl. Dr. Malaiholo, Amahusu", district: "Nusaniwe", date: "16 Jun 2025", volume: "Sedang", status: "Diverifikasi", description: "Sampah menumpuk di pinggir jalan.", type: "Campuran", priority: "Sedang" },
  { id: "BL-2025-026", location: "Jl. Hative Besar, Teluk Ambon", district: "Teluk Ambon", date: "16 Jun 2025", volume: "Kecil", status: "Ditolak", description: "Lokasi laporan tidak cukup jelas.", type: "Lainnya", priority: "Rendah" },
];

let reports = loadReports();
let activeFilter = "Semua";
let toastTimer;

function loadReports() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [...initialReports];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [...initialReports];
  } catch (error) {
    console.error("Tidak dapat memuat data laporan lokal:", error);
    showToast("Data lokal tidak dapat dibaca; menampilkan data contoh.");
    return [...initialReports];
  }
}

function saveReports() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    return true;
  } catch (error) {
    console.error("Tidak dapat menyimpan laporan ke penyimpanan browser:", error);
    return false;
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function statusClass(status) {
  return `status-${status.toLowerCase().replaceAll(" ", "-")}`;
}

function reportStatus(report) {
  return `<span class="status-pill ${statusClass(report.status)}">${escapeHTML(report.status)}</span>`;
}

function renderStats() {
  const count = (status) => reports.filter((report) => report.status === status).length;
  document.querySelector("#stat-total").textContent = reports.length;
  document.querySelector("#stat-pending").textContent = count("Menunggu") + count("Diverifikasi");
  document.querySelector("#stat-progress").textContent = count("Diproses");
  document.querySelector("#stat-completed").textContent = count("Selesai");
  document.querySelector("#nav-report-count").textContent = reports.length;
  document.querySelector("#map-active-count").textContent = `${reports.filter((report) => !["Selesai", "Ditolak"].includes(report.status)).length} titik`;
  document.querySelector("#high-priority-count").textContent = `${reports.filter((report) => report.priority === "Tinggi" && !["Selesai", "Ditolak"].includes(report.status)).length} laporan`;
  document.querySelector("#map-total-chip").textContent = `${reports.length} laporan`;
  document.querySelector("#filter-all-count").textContent = reports.length;
  document.querySelectorAll(".map-pin").forEach((pin) => {
    const activeCount = reports.filter((report) => report.district === pin.dataset.mapDistrict
      && !["Selesai", "Ditolak"].includes(report.status)).length;
    pin.querySelector("span").textContent = activeCount;
    pin.classList.toggle("hidden", activeCount === 0);
    pin.setAttribute("aria-label", `${activeCount} laporan aktif di ${pin.dataset.mapDistrict}`);
  });
}

function renderRecent() {
  const recent = [...reports].slice(0, 4);
  const symbols = ["▧", "◈", "▤", "▧"];
  document.querySelector("#recent-list").innerHTML = recent.map((report, index) => `
    <article class="recent-item">
      <span class="report-thumb thumb-${index}">${symbols[index]}</span>
      <span class="recent-copy"><strong>${escapeHTML(report.location)}</strong><small>${escapeHTML(report.id)} · ${escapeHTML(report.date)}</small></span>
      ${reportStatus(report)}
    </article>`).join("");
}

function renderTable() {
  const query = document.querySelector("#report-search").value.trim().toLowerCase();
  const filtered = reports.filter((report) => {
    const statusMatches = activeFilter === "Semua"
      || (activeFilter === "Menunggu" && ["Menunggu", "Diverifikasi"].includes(report.status))
      || report.status === activeFilter;
    return statusMatches && `${report.location} ${report.id} ${report.district}`.toLowerCase().includes(query);
  });
  document.querySelector("#report-table-body").innerHTML = filtered.map((report) => `
    <tr>
      <td>${escapeHTML(report.id)}</td>
      <td><span class="table-location"><strong>${escapeHTML(report.location)}</strong><small>${escapeHTML(report.district)}</small></span></td>
      <td>${escapeHTML(report.date)}</td><td>${escapeHTML(report.volume)}</td><td>${reportStatus(report)}</td>
    </tr>`).join("");
  document.querySelector("#empty-reports").classList.toggle("hidden", filtered.length > 0);
}

function render() {
  renderStats();
  renderRecent();
  renderTable();
}

function showView(name) {
  const titles = { dashboard: "Dashboard", reports: "Daftar laporan", map: "Peta laporan", schedule: "Jadwal angkut" };
  document.querySelectorAll(".page-view").forEach((view) => view.classList.toggle("active", view.id === `view-${name}`));
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === name));
  document.querySelector("#page-title").textContent = titles[name] || titles.dashboard;
  document.querySelector("#sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.add("hidden"), 3600);
}

function openModal() {
  document.querySelector("#report-modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
  window.setTimeout(() => document.querySelector("#report-location").focus(), 50);
}

function closeModal() {
  document.querySelector("#report-modal").classList.add("hidden");
  document.body.style.overflow = "";
}

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.view));
});
document.querySelectorAll("[data-view-link]").forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.viewLink));
});
document.querySelectorAll(".map-pin").forEach((pin) => {
  pin.addEventListener("click", () => {
    activeFilter = "Semua";
    document.querySelectorAll(".filter-tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.filter === "Semua"));
    document.querySelector("#report-search").value = pin.dataset.mapDistrict;
    renderTable();
    showView("reports");
  });
});
document.querySelectorAll('[data-action="new-report"]').forEach((button) => button.addEventListener("click", openModal));
document.querySelector("#mobile-menu").addEventListener("click", () => document.querySelector("#sidebar").classList.toggle("open"));
document.querySelector("#modal-close").addEventListener("click", closeModal);
document.querySelector("#cancel-report").addEventListener("click", closeModal);
document.querySelector("#report-modal").addEventListener("click", (event) => {
  if (event.target.id === "report-modal") closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModal();
});
document.querySelector("#notification-button").addEventListener("click", () => showToast("Notifikasi baru akan muncul di sini."));
document.querySelector("#profile-button").addEventListener("click", () => showToast("Mode demo: masuk sebagai Warga Ambon."));

document.querySelectorAll(".filter-tab").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter-tab").forEach((tab) => tab.classList.toggle("active", tab === button));
    renderTable();
  });
});
document.querySelector("#report-search").addEventListener("input", renderTable);
document.querySelector("#report-photo").addEventListener("change", (event) => {
  const file = event.target.files[0];
  document.querySelector("#photo-name").textContent = file ? file.name : "Pilih foto dari perangkat";
});

document.querySelector("#use-location").addEventListener("click", () => {
  const status = document.querySelector("#gps-status");
  if (!navigator.geolocation) {
    status.textContent = "GPS tidak didukung; masukkan lokasi secara manual.";
    return;
  }
  status.textContent = "Mengambil lokasi...";
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude, accuracy } = position.coords;
      document.querySelector("#report-location").value = `Koordinat ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
      status.textContent = accuracy > 50
        ? `Akurasi GPS ±${Math.round(accuracy)} m; lengkapi nama jalan/kelurahan.`
        : `Lokasi diperoleh (akurasi ±${Math.round(accuracy)} m). Tambahkan nama jalan/kelurahan.`;
      status.dataset.accuracy = String(accuracy);
    },
    (error) => {
      status.textContent = error.code === error.PERMISSION_DENIED
        ? "Izin lokasi ditolak; masukkan lokasi secara manual."
        : "Lokasi tidak dapat diambil; masukkan secara manual.";
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
  );
});

document.querySelector("#report-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  const now = new Date();
  const date = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(now);
  const volume = values.get("volume");
  const newReport = {
    id: `BL-${now.getFullYear()}-${String(Date.now()).slice(-6)}`,
    location: String(values.get("location")).trim(),
    district: String(values.get("district")),
    date,
    volume: String(volume),
    status: "Menunggu",
    description: String(values.get("description")).trim(),
    type: String(values.get("type")),
    priority: volume === "Besar" ? "Tinggi" : volume === "Sedang" ? "Sedang" : "Rendah",
  };
  reports = [newReport, ...reports];
  const saved = saveReports();
  render();
  form.reset();
  document.querySelector("#photo-name").textContent = "Pilih foto dari perangkat";
  document.querySelector("#gps-status").textContent = "Atau ketik lokasi secara manual";
  delete document.querySelector("#gps-status").dataset.accuracy;
  closeModal();
  showView("reports");
  showToast(saved
    ? `Laporan ${newReport.id} berhasil dicatat di browser ini.`
    : "Laporan ditambahkan, tetapi gagal disimpan. Data dapat hilang saat halaman ditutup.");
});

render();

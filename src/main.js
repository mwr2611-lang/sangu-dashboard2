import "./style.css";

import { routes } from "./router/routes.js";
import { MainLayout } from "./layouts/MainLayout.js";
import { updateTicketStatus } from "./services/api.js";

// =========================================================================
// GLOBAL STATE & MEMORI ALARM HELPDESK
// =========================================================================
window.currentPage = "dashboard";
window.alertedTickets = window.alertedTickets || []; 

// =======================
// NAVIGATION
// =======================
window.navigate = (page) => {
    window.currentPage = page;
    loadPage(page);
};

// ==========================================================
// PENGENDALI PANEL PENCARIAN & FILTER HARI TIKET
// ==========================================================
function bindTicketSearch() {
    const searchInput = document.getElementById("ticketSearch");
    const btnSearch = document.getElementById("btnSearch");
    const filterDate = document.getElementById("filterDate");
    const btnClearFilter = document.getElementById("btnClearFilter");

    if (!searchInput || !btnSearch || !filterDate || !btnClearFilter) return;

    if (window.lastSearchKeyword !== undefined) {
        searchInput.value = window.lastSearchKeyword;
    }
    if (window.lastFilterDate !== undefined) {
        filterDate.value = window.lastFilterDate;
    }

    const performFilter = () => {
        const keyword = searchInput.value.toLowerCase().trim();
        const selectedDate = filterDate.value; 
        
        window.lastSearchKeyword = searchInput.value;
        window.lastFilterDate = filterDate.value;

        const rows = document.querySelectorAll(".ticket-table tbody tr.ticket-row");

        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            const rawDateText = row.getAttribute("data-date") || ""; 

            let matchDate = true;
            if (selectedDate) {
                const [year, month, day] = selectedDate.split("-");
                const formatSlash = `${day}/${month}/${year}`; 
                matchDate = rawDateText.includes(formatSlash);
            }

            const matchKeyword = text.includes(keyword);

            if (matchKeyword && matchDate) {
                row.style.display = "";
            } else {
                row.style.display = "none";
            }
        });
    };

    btnSearch.onclick = performFilter;

    searchInput.onkeypress = (e) => {
        if (e.key === "Enter") performFilter();
    };

    filterDate.onchange = performFilter;

    btnClearFilter.onclick = () => {
        window.lastSearchKeyword = "";
        window.lastFilterDate = "";
        searchInput.value = "";
        filterDate.value = "";
        const rows = document.querySelectorAll(".ticket-table tbody tr.ticket-row");
        rows.forEach(row => row.style.display = "");
    };

    if (window.lastSearchKeyword || window.lastFilterDate) {
        performFilter();
    }
}

// =========================================================================
// 🆕 DRIVER ENGINE: EVENT HANDLER MANAJEMEN DATA QUICK REPLIES DI SETTINGS
// =========================================================================
function bindSettingsPageEvents() {
    if (window.currentPage !== "settings") return;

    const btnSave = document.getElementById("btnSaveQuickReply");
    const shortcutInput = document.getElementById("newQrShortcut");
    const textInput = document.getElementById("newQrText");

    // Eksekusi simpan template balasan baru
    if (btnSave) {
        btnSave.onclick = () => {
            let shortcut = shortcutInput.value.trim().replace(/\s+/g, "_").toLowerCase();
            const text = textInput.value.trim();

            if (!shortcut || !text) {
                alert("⚠️ Gagal! Mohon isi nama pintasan shortcut beserta teks balasan lengkapnya.");
                return;
            }

            // Bersihkan simbol pagar jika admin tidak sengaja mengetiknya
            if (shortcut.startsWith("#")) {
                shortcut = shortcut.substring(1);
            }

            let currentReplies = [];
            try {
                currentReplies = JSON.parse(localStorage.getItem("sangu-quick-replies")) || [];
            } catch (e) { currentReplies = []; }

            // Validasi duplikasi shortcut
            if (currentReplies.some(item => item.shortcut === shortcut)) {
                alert(`⚠️ Nama pintasan #${shortcut} sudah digunakan! Gunakan nama pintasan lain.`);
                return;
            }

            const newItem = {
                id: "qr-" + Date.now(),
                shortcut: shortcut,
                text: text
            };

            currentReplies.push(newItem);
            localStorage.setItem("sangu-quick-replies", JSON.stringify(currentReplies));
            
            // Re-render halaman settings secara instan agar tabel terupdate otomatis
            loadPage("settings");
            alert(`⚡ Sukses! Pintasan baru #${shortcut} berhasil didaftarkan ke memori.`);
        };
    }

    // Eksekusi penghapusan template balasan cepat
    document.querySelectorAll(".btn-delete-qr").forEach(button => {
        button.onclick = (e) => {
            const targetId = e.target.dataset.id;
            
            let currentReplies = [];
            try {
                currentReplies = JSON.parse(localStorage.getItem("sangu-quick-replies")) || [];
            } catch (err) { currentReplies = []; }

            const filteredReplies = currentReplies.filter(item => item.id !== targetId);
            localStorage.setItem("sangu-quick-replies", JSON.stringify(filteredReplies));
            
            loadPage("settings");
        };
    });
}

// =========================================================================
// 🌟 INJECTOR 1: PASANG TOMBOL SINKRONISASI CACHE DI TOPBAR
// =========================================================================
function injectSyncButton() {
    const clock = document.getElementById("clock");
    
    if (!clock || document.getElementById("btnGlobalSync")) return;

    const syncBtn = document.createElement("button");
    syncBtn.id = "btnGlobalSync";
    syncBtn.innerHTML = "🔄 Paksa Sinkronisasi";
    syncBtn.style = "padding: 6px 14px; background: #0284c7; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 12px; margin-left: 15px; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.08); transition: all 0.2s; font-family: inherit;";
    
    syncBtn.onmouseenter = () => { syncBtn.style.background = "#0369a1"; };
    syncBtn.onmouseleave = () => { syncBtn.style.background = "#0284c7"; };

    syncBtn.onclick = async () => {
        syncBtn.disabled = true;
        syncBtn.innerHTML = "⏳ Menghapus Cache RAM...";
        syncBtn.style.background = "#64748b";
        
        try {
            await fetch("http://localhost:3000/api/tickets/flush", { method: "POST" });
            await fetch("http://localhost:3000/api/statistik/flush", { method: "POST" });
            
            await loadPage(window.currentPage);
            
            alert("⚡ Sukses! Seluruh memori cache lokal berhasil dihancurkan. Website Anda kini memuat data segar paling teranyar langsung dari Google Spreadsheet.");
        } catch (err) {
            console.error("Gagal melakukan sinkronisasi paksa:", err);
            alert("Gagal menghubungi server untuk mengosongkan cache.");
        } finally {
            syncBtn.disabled = false;
            syncBtn.innerHTML = "🔄 Paksa Sinkronisasi";
            syncBtn.style.background = "#0284c7";
        }
    };

    clock.parentNode.insertBefore(syncBtn, clock.nextSibling);
}

// =========================================================================
// 🎨 INJECTOR 2: PANEL VISUAL CONTROLLER ADVANCED (MATTE GLASS DESIGN)
// =========================================================================
function injectCustomThemePanel() {
    const clock = document.getElementById("clock");
    if (!clock || document.getElementById("themeCustomizerWrapper")) return;

    const wrapper = document.createElement("div");
    wrapper.id = "themeCustomizerWrapper";
    wrapper.style = "position: relative; display: inline-block; margin-left: 12px; font-family: inherit;";

    wrapper.innerHTML = `
        <button id="btnToggleThemePanel" style="padding: 6px 14px; background: #0f172a; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 12px; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); transition: all 0.2s;">
            ⚙️ Visual FX Engine
        </button>
        
        <div id="customThemeBox" style="display: none; position: absolute; top: 35px; right: 0; width: 280px; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.15); z-index: 999999; flex-direction: column; gap: 12px; text-align: left;">
            <div style="font-size: 11px; font-weight: 800; color: #0f172a; letter-spacing: 0.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 2px;">🎛️ ADVANCED BACKGROUND KONTROL</div>
            
            <div style="display: flex; flex-direction: column; gap: 4px;">
                <label style="font-size: 11px; font-weight: 700; color: #475569;">📁 Muat File Gambar:</label>
                <input type="file" id="sanguBgUploader" accept="image/*" style="font-size: 11px; color: #475569; width: 100%;">
            </div>

            <div style="display: flex; flex-direction: column; gap: 4px;">
                <label style="font-size: 11px; font-weight: 700; color: #475569;">📐 Tata Letak Pas:</label>
                <select id="sanguBgSizeMode" style="font-size: 11px; color: #1e293b; padding: 5px; border-radius: 6px; border: 1px solid #cbd5e1; outline: none; font-weight: 700; cursor: pointer; background: #ffffff; width: 100%;">
                    <option value="cover">📺 Penuh Layar (Stretch)</option>
                    <option value="contain">🔍 Muat Sisi Tengah (Fit)</option>
                    <option value="repeat">🧱 Ulangi Pola (Ubin/Tile)</option>
                </select>
            </div>

            <div style="display: flex; flex-direction: column; gap: 2px;">
                <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:700; color:#475569;">
                    <span>🔍 Faktor Skala / Zoom:</span>
                    <span id="valScale">100%</span>
                </div>
                <input type="range" id="sanguScaleSlider" min="10" max="200" value="100" style="width: 100%; cursor: pointer;">
            </div>

            <div style="display: flex; flex-direction: column; gap: 2px;">
                <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:700; color:#475569;">
                    <span>🎚️ Efek Blur Radius:</span>
                    <span id="valBlur">0px</span>
                </div>
                <input type="range" id="sanguBlurSlider" min="0" max="20" value="0" style="width: 100%; cursor: pointer;">
            </div>

            <div style="display: flex; flex-direction: column; gap: 2px;">
                <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:700; color:#475569;">
                    <span>🔆 Kecerahan (Dimmer):</span>
                    <span id="valBright">100%</span>
                </div>
                <input type="range" id="sanguBrightSlider" min="30" max="150" value="100" style="width: 100%; cursor: pointer;">
            </div>

            <div style="display: flex; flex-direction: column; gap: 2px;">
                <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:700; color:#475569;">
                    <span>🛡️ Soliditas Tab Konten:</span>
                    <span id="valOpacity">94%</span>
                </div>
                <input type="range" id="sanguOpacitySlider" min="40" max="100" value="94" style="width: 100%; cursor: pointer;">
            </div>

            <button id="btnResetCustomBg" style="width: 100%; padding: 7px; background: #ef4444; color: white; border: none; border-radius: 6px; font-size: 11px; font-weight: 700; cursor: pointer; margin-top: 4px; text-align: center; box-shadow: 0 2px 4px rgba(239,68,68,0.2);">
                ⚡ Kembalikan Layar Kosong
            </button>
        </div>
    `;

    const syncBtn = document.getElementById("btnGlobalSync");
    if (syncBtn) { syncBtn.parentNode.insertBefore(wrapper, syncBtn.nextSibling); }

    const btnToggle = document.getElementById("btnToggleThemePanel");
    const themeBox = document.getElementById("customThemeBox");
    const fileUploader = document.getElementById("sanguBgUploader");
    const sizeModeSelect = document.getElementById("sanguBgSizeMode");
    const scaleSlider = document.getElementById("sanguScaleSlider");
    const blurSlider = document.getElementById("sanguBlurSlider");
    const brightSlider = document.getElementById("sanguBrightSlider");
    const opacitySlider = document.getElementById("sanguOpacitySlider");
    const btnReset = document.getElementById("btnResetCustomBg");

    btnToggle.onclick = (e) => {
        e.stopPropagation();
        themeBox.style.display = themeBox.style.display === "none" ? "flex" : "none";
    };
    themeBox.onclick = (e) => { e.stopPropagation(); };
    document.addEventListener("click", () => { themeBox.style.display = "none"; });

    scaleSlider.value = localStorage.getItem("sangu-fx-scale") || "100";
    blurSlider.value = localStorage.getItem("sangu-fx-blur") || "0";
    brightSlider.value = localStorage.getItem("sangu-fx-bright") || "100";
    opacitySlider.value = localStorage.getItem("sangu-fx-opacity") || "94";
    sizeModeSelect.value = localStorage.getItem("sangu-fx-mode") || "cover";

    document.getElementById("valScale").textContent = scaleSlider.value + "%";
    document.getElementById("valBlur").textContent = blurSlider.value + "px";
    document.getElementById("valBright").textContent = brightSlider.value + "%";
    document.getElementById("valOpacity").textContent = opacitySlider.value + "%";

    fileUploader.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            localStorage.setItem("sangu-custom-wallpaper", event.target.result);
            applyDynamicCustomTheme();
        };
        reader.readAsDataURL(file);
    };

    sizeModeSelect.onchange = (e) => {
        localStorage.setItem("sangu-fx-mode", e.target.value);
        applyDynamicCustomTheme();
    };

    scaleSlider.oninput = (e) => {
        document.getElementById("valScale").textContent = e.target.value + "%";
        localStorage.setItem("sangu-fx-scale", e.target.value);
        applyDynamicCustomTheme();
    };

    blurSlider.oninput = (e) => {
        document.getElementById("valBlur").textContent = e.target.value + "px";
        localStorage.setItem("sangu-fx-blur", e.target.value);
        applyDynamicCustomTheme();
    };

    brightSlider.oninput = (e) => {
        document.getElementById("valBright").textContent = e.target.value + "%";
        localStorage.setItem("sangu-fx-bright", e.target.value);
        applyDynamicCustomTheme();
    };

    opacitySlider.oninput = (e) => {
        document.getElementById("valOpacity").textContent = e.target.value + "%";
        localStorage.setItem("sangu-fx-opacity", e.target.value);
        applyDynamicCustomTheme();
    };

    btnReset.onclick = () => {
        localStorage.removeItem("sangu-custom-wallpaper");
        localStorage.removeItem("sangu-fx-opacity");
        localStorage.removeItem("sangu-fx-mode");
        localStorage.removeItem("sangu-fx-scale");
        localStorage.removeItem("sangu-fx-blur");
        localStorage.removeItem("sangu-fx-bright");
        
        fileUploader.value = "";
        sizeModeSelect.value = "cover";
        scaleSlider.value = "100";
        blurSlider.value = "0";
        brightSlider.value = "100";
        opacitySlider.value = "94";

        document.getElementById("valScale").textContent = "100%";
        document.getElementById("valBlur").textContent = "0px";
        document.getElementById("valBright").textContent = "100%";
        document.getElementById("valOpacity").textContent = "94%";

        applyDynamicCustomTheme();
        alert("🧹 Sistem FX dibersihkan total!");
    };

    applyDynamicCustomTheme();
}

// =========================================================================
// 🚀 RENDERING ENGINE: ADVANCED RENDERING VIA SEPARATED FX BACKGROUND LAYER
// =========================================================================
function applyDynamicCustomTheme() {
    let styleTag = document.getElementById("runtime-custom-theme-styles");
    if (!styleTag) {
        styleTag = document.createElement("style");
        styleTag.id = "runtime-custom-theme-styles";
        document.head.appendChild(styleTag);
    }

    const customWallpaper = localStorage.getItem("sangu-custom-wallpaper");
    const opacityValue = localStorage.getItem("sangu-custom-opacity") || "94";
    const bgMode = localStorage.getItem("sangu-fx-mode") || "cover";
    const scaleValue = localStorage.getItem("sangu-fx-scale") || "100";
    const blurValue = localStorage.getItem("sangu-fx-blur") || "0";
    const brightValue = localStorage.getItem("sangu-fx-bright") || "100";
    
    let fxLayer = document.getElementById("sangu-fx-rendering-layer");

    if (customWallpaper) {
        if (!fxLayer) {
            fxLayer = document.createElement("div");
            fxLayer.id = "sangu-fx-rendering-layer";
            document.body.insertBefore(fxLayer, document.body.firstChild);
        }

        fxLayer.style.position = "fixed";
        fxLayer.style.top = "0";
        fxLayer.style.left = "0";
        fxLayer.style.width = "100vw";
        fxLayer.style.height = "100vh";
        fxLayer.style.zIndex = "-9999";
        fxLayer.style.pointerEvents = "none";
        fxLayer.style.backgroundImage = `url('${customWallpaper}')`;
        fxLayer.style.backgroundPosition = "center top";
        fxLayer.style.backgroundAttachment = "fixed";

        fxLayer.style.filter = `blur(${blurValue}px) brightness(${brightValue}%)`;

        if (bgMode === "repeat") {
            fxLayer.style.backgroundSize = `${scaleValue * 4}px`; 
            fxLayer.style.backgroundRepeat = "repeat";
        } else if (bgMode === "contain") {
            fxLayer.style.backgroundSize = `${scaleValue}%`;
            fxLayer.style.backgroundRepeat = "no-repeat";
            fxLayer.style.backgroundPosition = "center";
        } else {
            fxLayer.style.backgroundSize = `${scaleValue * 1.2}%`;
            fxLayer.style.backgroundRepeat = "no-repeat";
        }

        const alpha = (opacityValue / 100).toFixed(2);
        styleTag.innerHTML = `
            body, #app, main, .main-content {
                background: rgba(248, 250, 252, ${alpha}) !important;
            }
            .stat-card, .bg-white, tr, table {
                background: #ffffff !important;
                border: 1px solid #e2e8f0 !important;
                box-shadow: 0 4px 14px rgba(148, 163, 184, 0.05) !important;
            }
        `;
    } else {
        styleTag.innerHTML = "";
        if (fxLayer) fxLayer.remove();
    }
}

// =========================================================================
// 🎴 DESAIN DOCK PANEL DENGAN FITUR TOMBOL CLOSE MASSAL (STYLE VERCEL)
// =========================================================================
function showVisualToastAlert(ticketId, ticketIssue) {
    if (!document.getElementById("dock-animation-styles")) {
        const styleTag = document.createElement("style");
        styleTag.id = "dock-animation-styles";
        styleTag.innerHTML = `
            @keyframes panelSlideIn {
                from { transform: translateX(360px); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes cardSlideIn {
                from { transform: translateY(15px); opacity: 0; }
                to { transform: translateY(0); opacity: 1; }
            }
            @keyframes pulseGlow {
                0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.5); }
                70% { box-shadow: 0 0 0 6px rgba(239, 68, 68, 0); }
                100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
            }
            .pulse-dot {
                width: 7px; height: 7px; background: #ef4444; border-radius: 50%;
                animation: pulseGlow 1.8s infinite; display: inline-block;
            }
        `;
        document.head.appendChild(styleTag);
    }

    let panel = document.getElementById("helpdesk-dock-panel");
    if (!panel) {
        panel = document.createElement("div");
        panel.id = "helpdesk-dock-panel";
        panel.style = "position: fixed; top: 80px; right: 20px; bottom: 20px; width: 310px; background: rgba(15, 23, 42, 0.75); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 12px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.3), 0 10px 10px -5px rgba(0,0,0,0.2); z-index: 999999; display: flex; flex-direction: column; overflow: hidden; pointer-events: auto; animation: panelSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;";
        
        panel.innerHTML = `
            <div style="padding: 14px 16px; border-bottom: 1px solid rgba(255,255,255,0.06); display: flex; justify-content: space-between; align-items: center; background: rgba(0,0,0,0.15);">
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span class="pulse-dot"></span>
                    <span style="font-size: 11px; font-weight: 800; color: #f8fafc; letter-spacing: 0.8px; font-family: inherit;">PANEL HELPDESK LIVE</span>
                </div>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <button id="btn-clear-all-dock" style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: #94a3b8; font-size: 10px; font-weight: 700; padding: 4px 10px; border-radius: 5px; cursor: pointer; transition: all 0.2s; font-family: inherit;" onmouseenter="this.style.background='rgba(239,68,68,0.2)'; this.style.color='#f8fafc'; this.style.borderColor='rgba(239,68,68,0.3)'" onmouseleave="this.style.background='rgba(255,255,255,0.05)'; this.style.color='#94a3b8'; this.style.borderColor='rgba(255,255,255,0.1)'">🗑️ Bersihkan</button>
                    <span id="dock-counter-badge" style="background: #ef4444; color: white; font-size: 10px; font-weight: 800; padding: 2px 7px; border-radius: 20px; font-family: monospace;">0</span>
                </div>
            </div>
            <div id="dock-cards-container" style="flex: 1; padding: 12px; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; scrollbar-width: thin;"></div>
        `;
        document.body.appendChild(panel);

        const clearAllBtn = document.getElementById("btn-clear-all-dock");
        if (clearAllBtn) {
            clearAllBtn.onclick = () => {
                const containerCards = document.getElementById("dock-cards-container");
                if (containerCards) {
                    containerCards.innerHTML = ""; 
                    window.updateDockBadgeCounter(); 
                }
            };
        }
    }

    const containerCards = document.getElementById("dock-cards-container");
    const counterBadge = document.getElementById("dock-counter-badge");

    const card = document.createElement("div");
    card.id = `dock-card-${ticketId}`;
    card.style = "background: rgba(30, 41, 59, 0.5); border: 1px solid rgba(255,255,255,0.05); border-radius: 8px; padding: 12px; display: flex; flex-direction: column; gap: 6px; animation: cardSlideIn 0.3s ease-out forwards; position: relative; transition: all 0.2s;";
    
    card.onmouseenter = () => { card.style.background = "rgba(30, 41, 59, 0.8)"; card.style.borderColor = "rgba(239,68,68,0.2)"; };
    card.onmouseleave = () => { card.style.background = "rgba(30, 41, 59, 0.5)"; card.style.borderColor = "rgba(255,255,255,0.05)"; };

    card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-weight: 800; color: #ef4444; font-size: 11px; letter-spacing: 0.3px; background: rgba(239,68,68,0.1); padding: 2px 6px; border-radius: 4px;">${ticketId}</span>
            <button style="background: none; border: none; color: #64748b; cursor: pointer; font-size: 14px; font-weight: 900; padding: 0;" onmouseenter="this.style.color='#94a3b8'" onmouseleave="this.style.color='#64748b'" onclick="document.getElementById('dock-card-${ticketId}').remove(); window.updateDockBadgeCounter();">×</button>
        </div>
        <div style="font-size: 12px; font-weight: 700; color: #f1f5f9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px;">
            Masalah: <span style="font-weight: 400; color: #cbd5e1;">${ticketIssue}</span>
        </div>
        <div style="font-size: 11px; color: #94a3b8; line-height: 1.4; font-style: italic; background: rgba(0,0,0,0.12); padding: 6px 8px; border-radius: 4px; border-left: 2px solid #64748b; margin-top: 2px;">
            Gak usah istikharah, langsung sikat ganti status!
        </div>
    `;

    containerCards.insertBefore(card, containerCards.firstChild);

    const updateDockBadgeCounter = () => {
        const count = containerCards.querySelectorAll('[id^="dock-card-"]').length;
        counterBadge.textContent = count;
        if (count === 0) {
            const currentPanel = document.getElementById("helpdesk-dock-panel");
            if (currentPanel) currentPanel.remove();
        }
    };
    
    window.updateDockBadgeCounter = updateDockBadgeCounter;
    updateDockBadgeCounter();
}

// =========================================================================
// 🔍 WORKER UTAMA BACKGROUND CHECKER: DETEKSI TIKET BARU LIVE TIAP 10 DETIK
// =========================================================================
async function checkIncomingTickets() {
    try {
        const response = await fetch("http://localhost:3000/api/tickets");
        if (!response.ok) return;
        const result = await response.json();

        if (result.success && Array.isArray(result.data)) {
            let adaTiketBaruGres = false;

            result.data.forEach(ticket => {
                if (ticket.status === "BARU") {
                    const id = ticket.id;
                    
                    if (!window.alertedTickets.includes(id)) {
                        window.alertedTickets.push(id);
                        adaTiketBaruGres = true;

                        showVisualToastAlert(id, ticket.issue || "Keluhan Umum");
                    }
                }
            });

            if (adaTiketBaruGres && window.currentPage === "tickets") {
                console.log("🔄 [LIVE RE-RENDER] Terdeteksi keluhan masuk gres! Memperbarui isi tabel...");
                loadPage("tickets");
            }
        }
    } catch (err) {
        console.warn("Gagal memantau antrean tiket di latar belakang:", err.message);
    }
}

// ==========================================
// JAM DIGITAL TOPBAR
// ==========================================
function startClock() {
    const clock = document.getElementById("clock");
    if (!clock) return;

    const update = () => {
        clock.textContent = new Date().toLocaleTimeString("id-ID");
    };

    update();
    if (window.clockInterval) clearInterval(window.clockInterval);
    window.clockInterval = setInterval(update, 1000);
}

// ==========================================
// MONITORING ANGKA REAL-TIME BACKEND BOT
// ==========================================
async function updateBotStats() {
    if (window.currentPage !== "dashboard") return;

    try {
        const response = await fetch("http://localhost:3000/api/dashboard"); 
        if (!response.ok) return;
        
        const data = await response.json();

        const botStatus = document.getElementById("bot-status");
        const botNumber = document.getElementById("bot-number");
        const totalMessages = document.getElementById("total-messages");
        const todayMessages = document.getElementById("today-messages");
        const lastMessage = document.getElementById("last-message");
        const ramUsage = document.getElementById("ram-usage");
        const uptime = document.getElementById("uptime");

        if (botStatus) {
            botStatus.textContent = data.connected ? "ONLINE" : "OFFLINE";
            botStatus.style.color = data.connected ? "green" : "red";
        }
        if (botNumber) {
            botNumber.textContent = data.bot.connected ? `+${data.bot.phone || ""}` : "-";
        }
        if (totalMessages) {
            totalMessages.textContent = data.messages.total ?? "0";
        }
        if (todayMessages) {
            todayMessages.textContent = data.messages.today ?? "0";
        }
        if (lastMessage) {
            const msg = data.messages.last || "-";
            lastMessage.textContent = msg.length > 25 ? msg.substring(0, 25) + "..." : msg;
        }
        if (ramUsage && data.system.memory.heapUsed) {
            const ramInMB = (data.system.memory.heapUsed / 1024 / 1024).toFixed(2);
            ramUsage.textContent = `${ramInMB} MB`;
        }
        if (uptime && data.system.uptime) {
            const totalMinutes = Math.floor(data.system.uptime / 60);
            const hours = Math.floor(totalMinutes / 60);
            const minutes = totalMinutes % 60;
            uptime.textContent = hours > 0 ? `${hours} jam ${minutes} menit` : `${minutes} menit`;
        }

    } catch (err) {
        console.error("Gagal memperbarui status bot secara real-time:", err);
    }
}

// ==========================================
// CORE ENGINE RENDER LAYOUT SPA
// ==========================================
async function loadPage(page = "dashboard") {
    try {
        const app = document.querySelector("#app");
        if (!app) return;

        app.style.opacity = "0.6";

        const route = routes[page];
        let content = "";

        if (!route) {
            content = "<h2>404 - Page Not Found</h2>";
        } else {
            const result = route();
            if (result instanceof Promise) {
                content = await result;
            } else {
                content = result;
            }
        }

        app.innerHTML = MainLayout(content);

        // INITIAL LIFECYCLE EXECUTION
        bindTicketSearch();
        bindSettingsPageEvents(); // ⚡ Menyuntikkan Event Listener Manajemen Quick Replies saat memuat halaman settings
        startClock();
        injectSyncButton(); 
        injectCustomThemePanel(); 
        
        applyDynamicCustomTheme();

        if (page === "dashboard") {
            updateBotStats();
        }

        app.style.opacity = "1";
    } catch (err) {
        console.error("LOAD PAGE ERROR:", err);
    }
}

window.loadPage = loadPage;

// INITIAL LOAD
loadPage(window.currentPage);

// AUTO REFRESH DASHBOARD STATS (TIAP 5 DETIK)
setInterval(() => {
    if (window.currentPage === "dashboard") {
        updateBotStats();
    }
}, 5000);

// 🚨 BACKGROUND LOOP MONITORING: Jalankan pengecekan tiket baru masuk berkala tiap 10 detik
setInterval(() => {
    checkIncomingTickets();
}, 10000);

// GLOBAL STATUS UPDATE SPREADSHEET HANDLER
document.addEventListener("change", async (e) => {
    if (!e.target.classList.contains("status-select")) return;

    const id = e.target.dataset.id;
    const status = e.target.value;

    try {
        await updateTicketStatus(id, status);
        loadPage(window.currentPage);
    } catch (err) {
        console.error("STATUS UPDATE ERROR:", err);
        alert("Gagal mengubah status");
    }
});
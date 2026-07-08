import { Header } from "../components/Header.js";

const API_URL = "http://localhost:3000/api/settings";

async function getSettings() {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Gagal mengambil data settings");
    return await res.json();
}

async function saveSettings(data) {
    const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Gagal menyimpan perubahan settings");
    return await res.json();
}

export function Settings() {
    // Memuat data konfigurasi asli dari file JSON sesaat setelah halaman dirender
    setTimeout(async () => {
        try {
            const result = await getSettings();
            const config = result.data;

            if (config) {
                document.getElementById("groq_api_key").value = config.groq_api_key || "";
                document.getElementById("groq_model").value = config.groq_model || "llama-3.3-70b-versatile";
                document.getElementById("max_history").value = config.max_history || 10;
                document.getElementById("temperature").value = config.temperature || 0.3;
                document.getElementById("temperature_val").textContent = config.temperature || 0.3;
                document.getElementById("maintenance_mode").checked = config.maintenance_mode === true;
                document.getElementById("typing_delay").value = config.typing_delay || 2;
                document.getElementById("auto_read").checked = config.auto_read === true;
                document.getElementById("spreadsheet_id").value = config.spreadsheet_id || "";
                document.getElementById("log_chat").checked = config.log_chat === true;

                // 🔌 REKONSILIASI DATA ANTI-BAN KE FORM INTERFACE
                document.getElementById("antiban_min_delay").value = config.antiban_min_delay || 2;
                document.getElementById("antiban_max_delay").value = config.antiban_max_delay || 5;
                document.getElementById("antiban_pattern_breaker").checked = config.antiban_pattern_breaker === true;
                document.getElementById("antiban_smart_read").checked = config.antiban_smart_read === true;
            }
        } catch (err) {
            console.error(err);
            alert("Gagal memuat konfigurasi dari server backend.");
        }
    }, 50);

    return `
        ${Header()}
        <div class="page-content" style="font-family: inherit; max-width: 900px;">
            <div style="margin-bottom: 25px;">
                <h1 style="font-size: 26px; color: #1e293b; font-weight: 800;">⚙️ System Settings</h1>
                <p style="color: #64748b; font-size: 14px; margin-top: 5px;">Konfigurasi parameter kecerdasan Groq AI, perilaku otomatisasi WhatsApp Bot, dan integrasi database.</p>
            </div>

            <div style="display: flex; flex-direction: column; gap: 20px;">
                
                <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
                    <h3 style="font-size: 16px; color: #0f172a; font-weight: 700; margin-bottom: 15px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px;">🧠 Groq AI Engine Configuration</h3>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                        <div style="display: flex; flex-direction: column; gap: 6px;">
                            <label style="font-size: 12px; font-weight: 700; color: #475569;">GROQ API KEY</label>
                            <input type="password" id="groq_api_key" style="padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px; font-family: monospace;" placeholder="gsk_..." />
                        </div>
                        <div style="display: flex; flex-direction: column; gap: 6px;">
                            <label style="font-size: 12px; font-weight: 700; color: #475569;">CHOSEN AI MODEL</label>
                            <select id="groq_model" style="padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px; font-weight: 600; background: white;">
                                <option value="llama-3.3-70b-versatile">llama-3.3-70b-versatile (Rekomendasi)</option>
                                <option value="llama3-8b-8192">llama3-8b-8192 (Hemat Token)</option>
                                <option value="mixtral-8x7b-32768">mixtral-8x7b-32768</option>
                            </select>
                        </div>
                        <div style="display: flex; flex-direction: column; gap: 6px;">
                            <label style="font-size: 12px; font-weight: 700; color: #475569;">MAX CONTEXT HISTORY (Pencegah Eror 413)</label>
                            <input type="number" id="max_history" style="padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px;" min="1" max="50" />
                        </div>
                        <div style="display: flex; flex-direction: column; gap: 6px;">
                            <label style="font-size: 12px; font-weight: 700; color: #475569;">AI CREATIVITY TEMPERATURE: <span id="temperature_val" style="color:#2563eb; font-weight:800;">0.3</span></label>
                            <input type="range" id="temperature" min="0" max="1" step="0.1" oninput="document.getElementById('temperature_val').textContent=this.value" style="margin-top: 12px; cursor: pointer;" />
                        </div>
                    </div>
                </div>

                <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
                    <h3 style="font-size: 16px; color: #0f172a; font-weight: 700; margin-bottom: 15px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px;">🤖 WhatsApp Bot Automation Behavior</h3>
                    <div style="display: flex; flex-direction: column; gap: 15px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; background: #fff5f5; padding: 12px; border-radius: 8px; border: 1px solid #fee2e2;">
                            <div>
                                <strong style="font-size: 14px; color: #991b1b; display: block;">Maintenance Mode (Mode Perawatan)</strong>
                                <small style="color: #b91c1c;">Jika aktif, bot berhenti menjawab AI dan mengumumkan mode perbaikan.</small>
                            </div>
                            <input type="checkbox" id="maintenance_mode" style="width: 20px; height: 20px; cursor: pointer;" />
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 5px;">
                            <div style="display: flex; flex-direction: column; gap: 6px;">
                                <label style="font-size: 12px; font-weight: 700; color: #475569;">SIMULASI JEDA MENGETIK BANNER (DETIK)</label>
                                <input type="number" id="typing_delay" style="padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px;" min="0" max="10" />
                            </div>
                            <div style="display: flex; align-items: center; gap: 10px; margin-top: 20px; padding-left: 10px;">
                                <input type="checkbox" id="auto_read" style="width: 18px; height: 18px; cursor: pointer;" />
                                <label style="font-size: 13px; font-weight: 700; color: #475569; cursor: pointer;" for="auto_read">Otomatis Centang Biru (Auto-Read Messages)</label>
                            </div>
                        </div>
                    </div>
                </div>

                <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); border-left: 5px solid #ef4444;">
                    <h3 style="font-size: 16px; color: #b91c1c; font-weight: 700; margin-bottom: 12px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px;">🛡️ Anti-Ban Human Shield Simulator</h3>
                    <p style="font-size: 13px; color: #64748b; margin-top: 0; margin-bottom: 15px; line-height: 1.4;">Mengubah interval respons robot secara matematis menjadi tidak beraturan demi menyamarkan sistem dari pengawas pemblokiran WhatsApp.</p>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
                        <div style="display: flex; flex-direction: column; gap: 6px;">
                            <label style="font-size: 12px; font-weight: 700; color: #475569;">⏳ JEDA MENGETIK ACAK MINIMUM (DETIK)</label>
                            <input type="number" id="antiban_min_delay" style="padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px;" min="1" max="10" />
                        </div>
                        <div style="display: flex; flex-direction: column; gap: 6px;">
                            <label style="font-size: 12px; font-weight: 700; color: #475569;">⌛ JEDA MENGETIK ACAK MAKSIMUM (DETIK)</label>
                            <input type="number" id="antiban_max_delay" style="padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px;" min="2" max="15" />
                        </div>
                    </div>

                    <div style="display: flex; flex-direction: column; gap: 12px; background: #fff5f5; padding: 15px; border-radius: 8px; border: 1px solid #fee2e2;">
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <input type="checkbox" id="antiban_pattern_breaker" style="width: 18px; height: 18px; cursor: pointer;" />
                            <label style="font-size: 13px; font-weight: 700; color: #475569; cursor: pointer;" for="antiban_pattern_breaker">🔀 Sisipkan Karakter Transparan Unik (Anti-Spam Pattern)</label>
                        </div>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <input type="checkbox" id="antiban_smart_read" style="width: 18px; height: 18px; cursor: pointer;" />
                            <label style="font-size: 13px; font-weight: 700; color: #475569; cursor: pointer;" for="antiban_smart_read">👁️ Perlambat Tanda Baca (Beri Jeda Alami Sebelum Centang Biru)</label>
                        </div>
                    </div>
                </div>

                <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
                    <h3 style="font-size: 16px; color: #0f172a; font-weight: 700; margin-bottom: 15px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px;">📊 Database & Spreadsheet Synchronization</h3>
                    <div style="display: flex; flex-direction: column; gap: 15px;">
                        <div style="display: flex; flex-direction: column; gap: 6px;">
                            <label style="font-size: 12px; font-weight: 700; color: #475569;">GOOGLE SPREADSHEET ID (TICKETS DESTINATION)</label>
                            <input type="text" id="spreadsheet_id" style="padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px; font-family: monospace;" />
                        </div>
                        <div style="display: flex; align-items: center; gap: 10px; padding-left: 5px;">
                            <input type="checkbox" id="log_chat" style="width: 18px; height: 18px; cursor: pointer;" />
                            <label style="font-size: 13px; font-weight: 700; color: #475569; cursor: pointer;" for="log_chat">Aktifkan Fitur Rekam Chat Otomatis (LOG_CHAT API)</label>
                        </div>
                    </div>
                </div>

                <div style="display: flex; justify-content: flex-end; margin-top: 10px; margin-bottom: 40px;">
                    <button onclick="processSaveSettings()" style="padding: 14px 30px; background: #2563eb; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 14px; box-shadow: 0 4px 12px rgba(37,99,235,0.25); transition: background 0.2s;">
                        💾 Simpan Seluruh Konfigurasi Sistem
                    </button>
                </div>

            </div>
        </div>
    `;
}

window.processSaveSettings = async () => {
    const data = {
        groq_api_key: document.getElementById("groq_api_key").value.trim(),
        groq_model: document.getElementById("groq_model").value,
        max_history: document.getElementById("max_history").value,
        temperature: document.getElementById("temperature").value,
        maintenance_mode: document.getElementById("maintenance_mode").checked,
        typing_delay: document.getElementById("typing_delay").value,
        auto_read: document.getElementById("auto_read").checked,
        spreadsheet_id: document.getElementById("spreadsheet_id").value.trim(),
        log_chat: document.getElementById("log_chat").checked,

        // 📥 PENGUMPUL DATA BARU: Mengirimkan status sakelar ke file JSON backend port 3000
        antiban_min_delay: document.getElementById("antiban_min_delay").value,
        antiban_max_delay: document.getElementById("antiban_max_delay").value,
        antiban_pattern_breaker: document.getElementById("antiban_pattern_breaker").checked,
        antiban_smart_read: document.getElementById("antiban_smart_read").checked
    };

    try {
        const result = await saveSettings(data);
        if (result.success) {
            alert("✨ Berhasil! Berkas settings.json telah diperbarui dan sistem Anti-Ban aktif.");
        }
    } catch (err) {
        console.error(err);
        alert("Gagal memperbarui konfigurasi sistem.");
    }
};
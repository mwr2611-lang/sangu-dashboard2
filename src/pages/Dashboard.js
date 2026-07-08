import { getDashboardData } from "../services/api.js";
import { Header } from "../components/Header.js";
import { Card } from "../components/Card.js";

if (!window.controlBot) {
    window.controlBot = async function(action) {
        const konfirmasi = confirm(`Apakah Anda yakin ingin melakukan tindakan [${action.toUpperCase()}] pada WhatsApp Bot?`);
        if (!konfirmasi) return;

        const btn = event?.target;
        const originalText = btn ? btn.innerHTML : "";

        try {
            if (btn) {
                btn.innerHTML = "⌛ Memproses...";
                btn.disabled = true;
            }

            const response = await fetch("http://localhost:3000/api/bot/control", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: action })
            });

            const result = await response.json();

            if (result.success) {
                alert(result.message);
                window.location.reload();
            } else {
                alert("❌ Gagal: " + result.message);
            }
        } catch (error) {
            console.error("Koneksi Error:", error);
            alert("❌ Gagal terhubung ke Server Backend Dashboard!");
        } finally {
            if (btn) {
                btn.innerHTML = originalText;
                btn.disabled = false;
            }
        }
    };
}

if (!window.startLogStream) {
    window.logEventSource = null;
    window.startLogStream = function() {
        const terminal = document.getElementById("web-terminal");
        if (!terminal) return;

        if (window.logEventSource) {
            window.logEventSource.close();
        }

        terminal.innerHTML = "⌛ Menghubungkan ke aliran konsol live bot...\n";
        window.logEventSource = new EventSource("http://localhost:3000/api/bot/logs");

        window.logEventSource.onmessage = function(event) {
            try {
                const logLine = JSON.parse(event.data);
                terminal.innerHTML += logLine + "\n";
                terminal.scrollTop = terminal.scrollHeight;
            } catch (e) {
                console.error("Gagal memproses baris log:", e);
            }
        };

        window.logEventSource.onerror = function() {
            terminal.innerHTML += "⚠️ [SISTEM] Koneksi live log terputus. Mencoba menyambung kembali otomatis...\n";
        };
    };
}

export async function Dashboard() {
    const data = await getDashboardData();
    
    // =========================================================================
    // DETEKSI LIVE APAKAH ADA QR CODE YANG SEDANG AKTIF DARI SERVER
    // =========================================================================
    let qrImageUrl = null;
    try {
        const qrResponse = await fetch("http://localhost:3000/api/bot/qr");
        const qrResult = await qrResponse.json();
        if (qrResult.success && qrResult.qr) {
            // Menggunakan QR Server API gratis untuk mengubah string QR menjadi Gambar instan
            qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrResult.qr)}`;
        }
    } catch (err) {
        console.error("Gagal mendeteksi status QR:", err);
    }

    return `
        ${Header()}

        <div style="background: white; padding: 22px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); margin-bottom: 25px; border-left: 5px solid #3b82f6;">
            <h3 style="margin-top: 0; margin-bottom: 8px; font-size: 16px; color: #1e293b; display: flex; align-items: center; gap: 8px; font-weight: 700;">
                🎮 Pusat Kendali Utama WhatsApp Bot Sangu
            </h3>
            <p style="font-size: 13px; color: #64748b; margin-bottom: 20px; margin-top: 0;">
                Gunakan panel nirkabel ini untuk mengontrol daur hidup layanan mesin WhatsApp Bot tanpa perlu menyentuh aplikasi CMD/Terminal VPS.
            </p>
            
            <div style="display: flex; gap: 12px; flex-wrap: wrap;">
                <button onclick="window.controlBot('start')" style="background: #22c55e; color: white; border: none; padding: 10px 18px; border-radius: 6px; font-weight: 600; font-size: 13px; cursor: pointer; display: flex; align-items: center; gap: 6px; box-shadow: 0 2px 4px rgba(34,197,94,0.2);">▶️ Jalankan Bot</button>
                <button onclick="window.controlBot('stop')" style="background: #ef4444; color: white; border: none; padding: 10px 18px; border-radius: 6px; font-weight: 600; font-size: 13px; cursor: pointer; display: flex; align-items: center; gap: 6px; box-shadow: 0 2px 4px rgba(239,68,68,0.2);">🛑 Matikan Bot</button>
                <button onclick="window.controlBot('restart')" style="background: #eab308; color: white; border: none; padding: 10px 18px; border-radius: 6px; font-weight: 600; font-size: 13px; cursor: pointer; display: flex; align-items: center; gap: 6px; box-shadow: 0 2px 4px rgba(234,179,8,0.2);">🔄 Muat Ulang (Restart)</button>
            </div>
        </div>

        ${qrImageUrl ? `
        <div style="background: #fff7ed; padding: 22px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); margin-bottom: 25px; border: 2px solid #fed7aa; border-left: 6px solid #f97316; display: flex; flex-direction: column; align-items: center; text-align: center;">
            <h3 style="margin-top: 0; margin-bottom: 6px; font-size: 16px; color: #ea580c; font-weight: 700; display: flex; align-items: center; gap: 6px;">
                ⚠️ TAUTAN PERANGKAT TERPUTUS!
            </h3>
            <p style="font-size: 13px; color: #7c2d12; margin-bottom: 18px; max-width: 550px; margin-top: 0;">
                Sesi masuk WhatsApp terlepas atau kedaluwarsa. Silakan buka aplikasi WhatsApp di HP Anda, masuk ke <b>Perangkat Tertaut</b>, lalu pindai kotak kode QR di bawah ini:
            </p>
            <div style="background: white; padding: 15px; border-radius: 10px; border: 1px solid #ffedd5; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1);">
                <img src="${qrImageUrl}" alt="WhatsApp QR Code" style="display: block; width: 200px; height: 200px;" />
            </div>
            <p style="font-size: 11px; color: #9a3412; margin-top: 12px; margin-bottom: 0; font-style: italic;">
                ⏳ Kotak gambar di atas akan otomatis hilang begitu HP Anda sukses terhubung kembali.
            </p>
        </div>
        ` : ''}

        <div style="background: white; padding: 22px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); margin-bottom: 25px; border-left: 5px solid #0f172a;">
            <h3 style="margin-top: 0; margin-bottom: 8px; font-size: 16px; color: #1e293b; display: flex; align-items: center; gap: 8px; font-weight: 700;">
                💻 Live Terminal Console Log (PM2 Output)
            </h3>
            <p style="font-size: 13px; color: #64748b; margin-bottom: 15px; margin-top: 0;">
                Memantau secara langsung baris instruksi engine, pesan masuk, detektif bot, dan pergerakan AI Groq secara real-time.
            </p>
            
            <div id="web-terminal" style="background: #0f172a; color: #38bdf8; font-family: 'Courier New', Courier, monospace; font-size: 12px; padding: 15px; border-radius: 8px; height: 250px; overflow-y: auto; white-space: pre-wrap; line-height: 1.6; border: 1px solid #1e293b; box-shadow: inset 0 2px 8px rgba(0,0,0,0.8);">
                ⌛ Mempersiapkan aliran log dari server...
            </div>
            
            <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" onload="window.startLogStream()" style="display:none;">
        </div>

        <div class="cards">
            ${Card({ icon: "🟢", title: "Status", value: data.bot?.connected ? "ONLINE" : "OFFLINE", subtitle: "WhatsApp Bot" })}
            ${Card({ icon: "📱", title: "WhatsApp", value: data.bot?.phone || "-", subtitle: "Nomor Bot" })}
            ${Card({ icon: "📨", title: "Total Pesan", value: data.messages?.total ?? 0, subtitle: "Semua Pesan" })}
            ${Card({ icon: "📅", title: "Hari Ini", value: data.messages?.today ?? 0, subtitle: "Pesan Hari Ini" })}
            ${Card({ icon: "💬", title: "Pesan Terakhir", value: data.messages?.last || "-", subtitle: "Last Message" })}
            ${Card({ icon: "🧠", title: "RAM", value: data.ram?.used ? `${(data.ram.used / 1024 / 1024).toFixed(2)} MB` : "0 MB", subtitle: "Memory Usage" })}
            ${Card({ icon: "⏱️", title: "Uptime", value: data.uptime ? `${Math.floor(data.uptime / 60)} menit` : "0 menit", subtitle: "Bot Aktif" })}
            ${Card({ icon: "🟢", title: "Node.js", value: data.node?.version || "-", subtitle: "Runtime" })}
            ${Card({ icon: "🕒", title: "Last Update", value: data.lastUpdate ? new Date(data.lastUpdate).toLocaleString("id-ID") : "-", subtitle: "Auto Refresh Data" })}
        </div>
    `;
}
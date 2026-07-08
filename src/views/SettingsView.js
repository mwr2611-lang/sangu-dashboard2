export function SettingsView() {
    // Mengambil data Quick Replies dari memori lokal (jika belum ada, diberi template default yang sangat berguna)
    let quickReplies = [];
    try {
        quickReplies = JSON.parse(localStorage.getItem("sangu-quick-replies")) || [
            { id: "qr-1", shortcut: "salah_nominal", text: "Assalamu'alaikum Wr. Wb. Terkait kendala salah input nominal transfer Sangu, mohon wali santri mengirimkan foto bukti transfer struk ATM/M-Banking beserta nama santri dan kelasnya ke chat ini nggih. Akan segera diproses manual oleh tim bendahara. Terima kasih." },
            { id: "qr-2", shortcut: "gagal_app", text: "Mohon maaf atas ketidaknyamanan Anda. Jika aplikasi mengalami hang atau putih saja, silakan lakukan hapus cache aplikasi lewat pengaturan HP Anda, lalu buka kembali. Pastikan koneksi internet dalam keadaan stabil." }
        ];
    } catch (e) {
        quickReplies = [];
    }

    // Merakit UI Pengaturan Kombinasi Kontrol Anti-Banned + Manajemen Quick Replies Modern
    return `
        <div class="settings-container" style="max-width: 800px; margin: 0 auto; padding: 10px; font-family: inherit;">
            <h2 style="font-size: 22px; font-weight: 800; color: #0f172a; margin-bottom: 20px; display: flex; align-items: center; gap: 10px;">
                ⚙️ Pengaturan Pusat Sistem Bot
            </h2>

            <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); margin-bottom: 24px;">
                <h3 style="font-size: 14px; font-weight: 800; color: #1e293b; margin-top: 0; margin-bottom: 12px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px;">
                    🛡️ SECURITY & ANTI-BANNED ENGINE
                </h3>
                <div style="display: flex; flex-direction: column; gap: 14px;">
                    <div style="display: flex; flex-direction: column; gap: 4px;">
                        <label style="font-size: 12px; font-weight: 700; color: #475569;">Jeda Waktu Antar Pesan (Detik):</label>
                        <input type="number" id="settingDelay" value="4" style="padding: 8px; border-radius: 6px; border: 1px solid #cbd5e1; font-size: 13px; width: 100%; max-width: 150px; outline: none;">
                        <small style="color: #64748b; font-size: 11px;">Rekomendasi aman: 4-7 detik untuk menghindari deteksi spam WhatsApp.</small>
                    </div>
                </div>
            </div>

            <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                <h3 style="font-size: 14px; font-weight: 800; color: #1e293b; margin-top: 0; margin-bottom: 4px;">
                    📋 MANAGEMENT QUICK REPLIES (TEMPLATE BALASAN CEPAT)
                </h3>
                <p style="font-size: 11px; color: #64748b; margin-bottom: 16px; margin-top: 0;">
                    Kelola draf pesan instruksi massal di bawah ini. Template ini akan otomatis muncul sebagai tombol aksi kilat di samping baris tiket keluhan admin.
                </p>

                <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; margin-bottom: 20px; display: flex; flex-direction: column; gap: 10px;">
                    <div style="font-size: 11px; font-weight: 800; color: #0f172a;">➕ TAMBAH TEMPLATE BALASAN BARU</div>
                    <div style="display: flex; gap: 12px; flex-wrap: wrap;">
                        <div style="flex: 1; min-width: 180px; display: flex; flex-direction: column; gap: 4px;">
                            <label style="font-size: 11px; font-weight: 700; color: #475569;">Nama Pintasan (Tanpa Spasi):</label>
                            <input type="text" id="newQrShortcut" placeholder="contoh: salah_transfer" style="padding: 6px 10px; border-radius: 6px; border: 1px solid #cbd5e1; font-size: 12px; outline: none; font-weight: 700;">
                        </div>
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 4px;">
                        <label style="font-size: 11px; font-weight: 700; color: #475569;">Isi Teks Balasan Panjang Otomatis:</label>
                        <textarea id="newQrText" rows="3" placeholder="Tuliskan kalimat instruksi lengkap dan sopan untuk wali santri..." style="padding: 8px; border-radius: 6px; border: 1px solid #cbd5e1; font-size: 12px; outline: none; resize: vertical; font-family: inherit; line-height: 1.4;"></textarea>
                    </div>
                    <button id="btnSaveQuickReply" style="align-self: flex-end; padding: 6px 16px; background: #10b981; color: white; border: none; border-radius: 6px; font-size: 12px; font-weight: 700; cursor: pointer; transition: background 0.2s;" onmouseenter="this.style.background='#059669'" onmouseleave="this.style.background='#10b981'">
                        💾 Simpan Template
                    </button>
                </div>

                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; font-size: 12px; text-align: left;">
                        <thead>
                            <tr style="background: #f1f5f9; border-bottom: 2px solid #e2e8f0;">
                                <th style="padding: 10px; font-weight: 800; color: #334155; width: 25%;">Pintasan / Shortcut</th>
                                <th style="padding: 10px; font-weight: 800; color: #334155;">Isi Draft Pesan Otomatis</th>
                                <th style="padding: 10px; font-weight: 800; color: #334155; width: 10%; text-align: center;">Aksi</th>
                            </tr>
                        </thead>
                        <tbody id="quickRepliesTableBody">
                            ${quickReplies.map(qr => `
                                <tr style="border-bottom: 1px solid #e2e8f0;" class="qr-row-item">
                                    <td style="padding: 10px; font-weight: 700; color: #0284c7; font-family: monospace;">#${qr.shortcut}</td>
                                    <td style="padding: 10px; color: #334155; line-height: 1.4; max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: normal;">${qr.text}</td>
                                    <td style="padding: 10px; text-align: center;">
                                        <button class="btn-delete-qr" data-id="${qr.id}" style="background: none; border: none; color: #ef4444; font-weight: 700; cursor: pointer; padding: 4px 8px; font-size: 12px;" onmouseenter="this.style.color='#b91c1c'" onmouseleave="this.style.color='#ef4444'">
                                            🗑️ Hapus
                                        </button>
                                    </td>
                                </tr>
                            `).join("")}
                            ${quickReplies.length === 0 ? `<tr><td colspan="3" style="padding: 20px; text-align: center; color: #94a3b8; font-style: italic;">Belum ada template balasan cepat kustom. Silakan buat di atas!</td></tr>` : ""}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}
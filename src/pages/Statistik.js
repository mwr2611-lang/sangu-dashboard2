import { Header } from "../components/Header.js";

// =========================================================================
// SUNTIKAN FUNGSI FILTER GLOBAL KE WINDOW (Pemicu Reload Data)
// =========================================================================
if (!window.changeStatFilter) {
    window.currentStatFilter = "7days"; // Default awal: 7 hari terakhir
    window.changeStatFilter = function(value) {
        window.currentStatFilter = value;
        // Panggil fungsi pembuka halaman bawaan main.js Anda untuk render ulang komponen
        if (typeof window.loadPage === "function") {
            window.loadPage("statistik");
        } else {
            window.location.reload();
        }
    };
}

export async function Statistik() {
    // Ambil status filter aktif saat ini
    const activeFilter = window.currentStatFilter || "7days";

    let statsData = {
        totalChat: 0,
        tiketSelesai: 0,
        tiketProses: 0,
        kategori: [],
        trenMingguan: []
    };

    try {
        // Mengirimkan parameter rentang waktu secara dinamis ke port 3000
        const response = await fetch(`http://localhost:3000/api/statistik?range=${activeFilter}`);
        const result = await response.json();
        
        if (result.success) {
            statsData = result.data;
        }
    } catch (error) {
        console.error("❌ Gagal memuat data statistik live:", error);
    }

    return `
        ${Header()}

        <div style="margin-bottom: 25px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px;">
            <div>
                <h2 style="margin: 0 0 5px 0; font-size: 22px; color: #1e293b; font-weight: 700;">📊 Analisis & Statistik Sistem</h2>
                <p style="margin: 0; font-size: 13px; color: #64748b;">Laporan performa respons robot AI, diagram keluhan wali santri, dan grafik tren trafik pesan masuk.</p>
            </div>
            
            <div>
                <select onchange="window.changeStatFilter(this.value)" style="padding: 8px 14px; border-radius: 6px; border: 1px solid #cbd5e1; font-size: 13px; font-weight: 600; color: #334155; background: white; cursor: pointer; box-shadow: 0 1px 2px rgba(0,0,0,0.05); outline: none;">
                    <option value="7days" ${activeFilter === "7days" ? "selected" : ""}>📅 7 Hari Terakhir</option>
                    <option value="today" ${activeFilter === "today" ? "selected" : ""}>☀️ Hari Ini</option>
                    <option value="30days" ${activeFilter === "30days" ? "selected" : ""}>🗓️ 30 Hari Terakhir</option>
                    <option value="all" ${activeFilter === "all" ? "selected" : ""}>🌍 Semua Waktu</option>
                </select>
            </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin-bottom: 25px;">
            <div style="background: white; padding: 20px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); border-top: 4px solid #3b82f6;">
                <div style="font-size: 11px; color: #64748b; font-weight: 700; letter-spacing: 0.5px;">ESTIMASI TRAFIK CHAT</div>
                <div style="font-size: 26px; font-weight: 700; color: #1e293b; margin-top: 8px;">${statsData.totalChat} <span style="font-size: 12px; color: #22c55e; font-weight: 600;">💬 Pesan</span></div>
            </div>
            <div style="background: white; padding: 20px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); border-top: 4px solid #22c55e;">
                <div style="font-size: 11px; color: #64748b; font-weight: 700; letter-spacing: 0.5px;">TIKET BERHASIL DISELESAIKAN</div>
                <div style="font-size: 26px; font-weight: 700; color: #22c55e; margin-top: 8px;">${statsData.tiketSelesai} <span style="font-size: 12px; color: #64748b; font-weight: 500;">Kasus</span></div>
            </div>
            <div style="background: white; padding: 20px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); border-top: 4px solid #eab308;">
                <div style="font-size: 11px; color: #64748b; font-weight: 700; letter-spacing: 0.5px;">TIKET DALAM PROSES ANTREAN</div>
                <div style="font-size: 26px; font-weight: 700; color: #eab308; margin-top: 8px;">${statsData.tiketProses} <span style="font-size: 12px; color: #64748b; font-weight: 500;">Antrean</span></div>
            </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 25px;">
            
            <div style="background: white; padding: 22px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                <h3 style="margin-top: 0; margin-bottom: 20px; font-size: 15px; color: #1e293b; font-weight: 700;">📈 Tren Trafik Chat Bulanan/Mingguan (7 Hari Terakhir)</h3>
                
                <div style="display: flex; justify-content: space-between; align-items: flex-end; height: 180px; padding: 10px 5px; border-bottom: 2px solid #e2e8f0; margin-bottom: 10px;">
                    ${statsData.trenMingguan.map(item => `
                        <div style="display: flex; flex-direction: column; align-items: center; flex: 1; height: 100%; justify-content: flex-end;">
                            <div style="background: #38bdf8; width: 55%; height: ${item.tinggi}; border-radius: 4px 4px 0 0; min-height: 5px; position: relative;">
                                <span style="position: absolute; top: -20px; left: 50%; transform: translateX(-50%); font-size: 10px; font-weight: 700; color: #0369a1;">${item.jumlah}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <div style="display: flex; justify-content: space-between; text-align: center;">
                    ${statsData.trenMingguan.map(item => `
                        <div style="flex: 1; font-size: 12px; color: #64748b; font-weight: 600;">${item.hari}</div>
                    `).join('')}
                </div>
            </div>

            <div style="background: white; padding: 22px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                <h3 style="margin-top: 0; margin-bottom: 20px; font-size: 15px; color: #1e293b; font-weight: 700;">🎯 Top Kategori Keluhan Periode Terpilih</h3>
                
                <div style="display: flex; flex-direction: column; gap: 18px;">
                    ${statsData.kategori.map(kat => `
                        <div>
                            <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; font-weight: 600;">
                                <span style="color: #334155;">${kat.nama}</span>
                                <span style="color: ${kat.warna};">${kat.jumlah} Tiket (${kat.persen}%)</span>
                            </div>
                            <div style="background: #f1f5f9; width: 100%; height: 8px; border-radius: 999px; overflow: hidden;">
                                <div style="background: ${kat.warna}; width: ${kat.persen}%; height: 100%; border-radius: 999px;"></div>
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <div style="margin-top: 22px; background: #f8fafc; padding: 12px; border-radius: 8px; border: 1px dashed #cbd5e1; font-size: 12px; color: #475569; line-height: 1.5;">
                    💡 **Informasi Filter:** Seluruh data kartu ringkasan di atas disaring secara otomatis menggunakan opsi rentang waktu yang sedang Anda pilih pada dropdown kanan atas.
                </div>
            </div>

        </div>
    `;
}
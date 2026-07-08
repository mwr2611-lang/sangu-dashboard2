import { Header } from "../components/Header.js";
import { getSOP, saveSOP, deleteSOP } from "../services/api.js";

export function SOP() {
    // Jalankan penarikan data json di latar belakang setelah HTML layout siap
    setTimeout(async () => {
        const tbody = document.getElementById("sop-table-body");
        if (!tbody) return;

        try {
            const result = await getSOP();
            const sops = result.data || [];

            if (sops.length === 0) {
                tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 40px; color: #94a3b8;">Tidak menemukan skema data operasional di dalam berkas sop.json</td></tr>`;
                return;
            }

            // Merender baris data objek asli sop.json Anda ke dalam tabel
            tbody.innerHTML = sops.map(item => `
                <tr>
                    <td><span style="background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; padding: 5px 10px; border-radius: 6px; font-weight: 800; font-size: 12px; font-family: monospace; display:inline-block;">${item.id}</span></td>
                    <td><strong style="color: #1e293b; font-size: 14px;">${item.title || '-'}</strong></td>
                    <td>
                        <div style="color: #475569; font-size: 13px; line-height: 1.5; margin-bottom: 8px; white-space: pre-line;">${item.description || '-'}</div>
                        
                        ${item.required_data && item.required_data.length > 0 ? `
                            <div style="margin-top: 6px; display:flex; flex-wrap:wrap; gap:4px; align-items:center;">
                                <small style="font-weight:700; color:#475569; font-size:11px;">WAJIB DATA:</small>
                                ${item.required_data.map(req => `<span style="background:#ef4444; color:white; font-size:11px; padding:1px 6px; border-radius:4px; font-weight:600;">📌 ${req}</span>`).join('')}
                            </div>
                        ` : ''}

                        ${item.steps && item.steps.length > 0 ? `
                            <div style="margin-top: 6px; color:#334155; font-size:12px;">
                                <small style="font-weight:700; color:#475569; font-size:11px; display:block; margin-bottom:2px;">ALUR LANGKAH:</small>
                                ${item.steps.map((st, idx) => `<div style="padding-left:10px;">${idx + 1}. ${st}</div>`).join('')}
                            </div>
                        ` : ''}

                        ${item.notes && item.notes.length > 0 ? `
                            <div style="margin-top: 6px; display:flex; flex-wrap:wrap; gap:4px; align-items:center;">
                                <small style="font-weight:700; color:#475569; font-size:11px;">NOTES:</small>
                                ${item.notes.map(note => `<span style="background:#fff7ed; color:#ea580c; border:1px solid #ffedd5; font-size:11px; padding:1px 6px; border-radius:4px;">💡 ${note}</span>`).join('')}
                            </div>
                        ` : ''}
                    </td>
                    <td>
                        <div style="display: flex; gap: 8px; justify-content: center;">
                            <button onclick="editSOP('${item.id}', '${escapeHtml(item.title)}', '${escapeHtml(item.description)}', '${escapeHtml(item.required_data ? item.required_data.join('\\n') : '')}', '${escapeHtml(item.notes ? item.notes.join('\\n') : '')}', '${escapeHtml(item.steps ? item.steps.join('\\n') : '')}')" style="padding: 6px 12px; background: #f59e0b; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px;">✏️ Edit</button>
                            <button onclick="processDeleteSOP('${item.id}')" style="padding: 6px 12px; background: #ef4444; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px;">🗑️ Hapus</button>
                        </div>
                    </td>
                </tr>
            `).join("");

        } catch (err) {
            console.error("Gagal memuat data SOP:", err);
            tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 40px; color: #ef4444;">Gagal mengambil data dari API backend. Pastikan server backend menyala.</td></tr>`;
        }
    }, 50);

    return `
        ${Header()}
        <div class="page-content">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px;">
                <div>
                    <h1 style="font-size: 26px; color: #1e293b; font-weight: 800;">📖 SOP Knowledge Base</h1>
                    <p style="color: #64748b; font-size: 14px; margin-top: 5px;">Kelola repositori alur respon otomatis instruksi manual WhatsApp Bot Sangu.</p>
                </div>
                <button onclick="openSOPModal()" style="padding: 12px 20px; background: #2563eb; color: #fff; border: none; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 14px; box-shadow: 0 4px 12px rgba(37,99,235,0.2);">
                    ➕ Tambah Struktur SOP Baru
                </button>
            </div>

            <div class="ticket-table">
                <table>
                    <thead>
                        <tr>
                            <th style="width: 200px;">KEY TRIGGER BOT</th>
                            <th style="width: 220px;">Judul Informasi (Title)</th>
                            <th>Rincian Parameter & Alur Deskripsi Panduan</th>
                            <th style="width: 150px; text-align: center;">Aksi</th>
                        </tr>
                    </thead>
                    <tbody id="sop-table-body">
                        <tr>
                            <td colspan="4" style="text-align: center; padding: 40px; color: #64748b;">
                                ⏳ Sedang sinkronisasi basis data sop.json...
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <div id="sopModal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(15, 23, 42, 0.6); z-index: 9999; align-items: center; justify-content: center; backdrop-filter: blur(4px);">
            <div style="background: #ffffff; width: 100%; max-width: 600px; padding: 25px; border-radius: 12px; box-shadow: 0 20px 25px rgba(0,0,0,0.15); max-height: 92vh; overflow-y: auto;">
                <h3 id="modalSOPTitle" style="font-size: 18px; color: #1e293b; margin-bottom: 20px; font-weight: 700;">Tambah Skema SOP Baru</h3>
                <input type="hidden" id="sopOriginalId" />
                <div style="display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px;">
                    <label style="font-size: 11px; font-weight: 700; color: #64748b;">KEY CODE TRIGGER BOT</label>
                    <input type="text" id="sopId" placeholder="Contoh: KARTU_HILANG" style="padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px; font-family: monospace; font-weight:700;" />
                </div>
                <div style="display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px;">
                    <label style="font-size: 11px; font-weight: 700; color: #64748b;">JUDUL TAMPILAN PANDUAN (TITLE)</label>
                    <input type="text" id="sopTitle" style="padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px; font-weight: 600;" />
                </div>
                <div style="display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px;">
                    <label style="font-size: 11px; font-weight: 700; color: #64748b;">DESKRIPSI INSTRUKSI CHAT</label>
                    <textarea id="sopDescription" rows="2" style="padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px; font-family: inherit; resize: vertical;"></textarea>
                </div>
                <div style="display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px;">
                    <label style="font-size: 11px; font-weight: 700; color: #64748b;">DATA YANG WAJIB DIKIRIM USER (SATU PER BARIS)</label>
                    <textarea id="sopRequiredData" rows="2" style="padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px; font-family: inherit; resize: vertical;"></textarea>
                </div>
                <div style="display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px;">
                    <label style="font-size: 11px; font-weight: 700; color: #64748b;">ALUR LANGKAH MANDIRI (SATU PER BARIS)</label>
                    <textarea id="sopSteps" rows="2" style="padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px; font-family: inherit; resize: vertical;"></textarea>
                </div>
                <div style="display: flex; flex-direction: column; gap: 4px; margin-bottom: 20px;">
                    <label style="font-size: 11px; font-weight: 700; color: #64748b;">CATATAN TAMBAHAN (SATU PER BARIS)</label>
                    <textarea id="sopNotes" rows="2" style="padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px; font-family: inherit; resize: vertical;"></textarea>
                </div>
                <div style="display: flex; gap: 10px; justify-content: flex-end;">
                    <button onclick="closeSOPModal()" style="padding: 10px 16px; background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; border-radius: 8px; cursor: pointer;">Batal</button>
                    <button onclick="processSaveSOP()" style="padding: 10px 22px; background: #2563eb; color: #fff; border: none; border-radius: 8px; cursor: pointer; font-weight: 700;">Simpan Ke File JSON</button>
                </div>
            </div>
        </div>
    `;
}

function escapeHtml(text) {
    if (!text) return '';
    return text.replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

window.openSOPModal = () => {
    document.getElementById("sopOriginalId").value = "";
    document.getElementById("sopId").value = "";
    document.getElementById("sopId").disabled = false;
    document.getElementById("sopTitle").value = "";
    document.getElementById("sopDescription").value = "";
    document.getElementById("sopRequiredData").value = "";
    document.getElementById("sopSteps").value = "";
    document.getElementById("sopNotes").value = "";
    document.getElementById("modalSOPTitle").textContent = "Tambah Skema SOP Baru";
    document.getElementById("sopModal").style.display = "flex";
};

window.closeSOPModal = () => {
    document.getElementById("sopModal").style.display = "none";
};

window.editSOP = (id, title, description, requiredData, notes, steps) => {
    document.getElementById("sopOriginalId").value = id;
    document.getElementById("sopId").value = id;
    document.getElementById("sopId").disabled = true; 
    document.getElementById("sopTitle").value = title;
    document.getElementById("sopDescription").value = description;
    document.getElementById("sopRequiredData").value = requiredData.replace(/\\n/g, '\n');
    document.getElementById("sopSteps").value = steps.replace(/\\n/g, '\n');
    document.getElementById("sopNotes").value = notes.replace(/\\n/g, '\n');
    document.getElementById("modalSOPTitle").textContent = "Update Struktur Data SOP";
    document.getElementById("sopModal").style.display = "flex";
};

window.processSaveSOP = async () => {
    const originalId = document.getElementById("sopOriginalId").value;
    const id = document.getElementById("sopId").value.trim();
    const title = document.getElementById("sopTitle").value.trim();
    const description = document.getElementById("sopDescription").value.trim();
    const required_data = document.getElementById("sopRequiredData").value.trim();
    const steps = document.getElementById("sopSteps").value.trim();
    const notes = document.getElementById("sopNotes").value.trim();

    if (!id || !title || !description) {
        alert("Kolom KEY TRIGGER, Judul, dan Deskripsi wajib diisi!");
        return;
    }

    try {
        const result = await saveSOP({ originalId, id, title, description, required_data, notes, steps });
        if (result.success) {
            alert("Database asli berkas sop.json berhasil diperbarui & sinkron!");
            window.closeSOPModal();
            window.loadPage("sop");
        }
    } catch (err) {
        console.error(err);
        alert("Gagal melakukan sinkronisasi data.");
    }
};

window.processDeleteSOP = async (id) => {
    if (!confirm(`Hapus seluruh skema data SOP [${id}] ini dari file json?`)) return;
    try {
        const result = await deleteSOP(id);
        if (result.success) {
            alert("Aturan SOP berhasil dihapus dari file.");
            window.loadPage("sop");
        }
    } catch (err) {
        console.error(err);
        alert("Gagal menghapus aturan.");
    }
};
import { Header } from "../components/Header.js";
import {
    getTickets,
    updateTicketStatus
} from "../services/api.js";

export async function Ticket() {

    const result = await getTickets();
    const tickets = result.data;

    const total = tickets.length;
    const open = tickets.filter(t => t.status === "BARU").length;
    const process = tickets.filter(t => t.status === "BELUM DI PROSES").length;
    const done = tickets.filter(t => t.status === "SELESAI").length;

    return `
        ${Header()}

        <div class="page-content">

            <h1>🎫 Ticket Management</h1>
            <p style="color: #666; margin-bottom: 25px;">Kelola semua ticket Help Desk dari WhatsApp Bot secara terpusat.</p>

            <div class="ticket-toolbar" style="display: flex; gap: 15px; margin-bottom: 30px; flex-wrap: wrap; align-items: center; background: #fff; padding: 15px 20px; border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,.04); border: 1px solid #e5e7eb;">
                
                <div style="flex: 2; min-width: 280px; display: flex; gap: 8px;">
                    <input 
                        type="text" 
                        id="ticketSearch" 
                        placeholder="🔍 Cari ID, Nama atau Keluhan..."
                        style="flex: 1; padding: 11px 14px; border: 1px solid #cbd5e1; border-radius: 8px; outline: none; font-size: 14px;"
                    />
                    <button id="btnSearch" style="padding: 11px 20px; background: #2563eb; color: #fff; border: none; border-radius: 8px; cursor: pointer; font-weight: bold; font-size: 14px; white-space: nowrap;">
                        🔎 Cari Data
                    </button>
                </div>

                <div style="width: 1px; height: 25px; background: #e5e7eb;"></div>

                <div style="display: flex; align-items: center; gap: 10px; flex: 1.5; min-width: 250px; justify-content: flex-end; flex-wrap: wrap;">
                    <span style="font-size: 13px; font-weight: bold; color: #4b5563;">📅 Pilih Tanggal:</span>
                    <input 
                        type="date" 
                        id="filterDate" 
                        style="padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px; outline: none; font-size: 14px; background: #f9fafb; color: #374151;"
                    />

                    <button id="btnClearFilter" style="padding: 11px 14px; background: #f3f4f6; color: #4b5563; border: 1px solid #cbd5e1; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: bold;">
                        🔄 Reset
                    </button>
                </div>

            </div>

            <div class="ticket-summary">

                <div class="summary-card total-card">
                    <h3>Total Ticket</h3>
                    <span>${total}</span>
                </div>

                <div class="summary-card open-card">
                    <h3>Open</h3>
                    <span>${open}</span>
                </div>

                <div class="summary-card process-card">
                    <h3>Process</h3>
                    <span>${process}</span>
                </div>

                <div class="summary-card done-card">
                    <h3>Done</h3>
                    <span>${done}</span>
                </div>

            </div>

            <div class="ticket-table">

                <table>

                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>User</th>
                            <th>Masalah</th>
                            <th>Status</th>
                            <th>Waktu</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${
                            tickets.length === 0
                            ? `
                                <tr>
                                    <td colspan="5" style="text-align: center; padding: 30px; color: #9ca3af;">Belum ada ticket masuk</td>
                                </tr>
                              `
                            : tickets.map(ticket => `
                                <tr class="ticket-row" data-date="${ticket.createdAt}">
                                    <td><strong>${ticket.id}</strong></td>
                                    <td>${ticket.name}</td>
                                    <td>${ticket.issue}</td>
                                    
                                    <td>
                                        <select onchange="changeStatus('${ticket.id}', this.value)" class="status-select">
                                            <option value="BARU" ${ticket.status == "BARU" ? "selected" : ""}>BARU</option>
                                            <option value="BELUM DI PROSES" ${ticket.status == "BELUM DI PROSES" ? "selected" : ""}>BELUM DI PROSES</option>
                                            <option value="SELESAI" ${ticket.status == "SELESAI" ? "selected" : ""}>SELESAI</option>
                                        </select>
                                    </td>

                                    <td class="time-column">${ticket.createdAt}</td>
                                </tr>
                            `).join("")
                        }
                    </tbody>

                </table>

            </div>

        </div>
    `;
}

window.changeStatus = async (id, status) => {
    try {
        const result = await updateTicketStatus(id, status);
        if (result.success) {
            alert("Status berhasil diubah");
            window.loadPage("ticket");
        } else {
            alert("Gagal mengubah status");
        }
    } catch (err) {
        console.error(err);
        alert("Gagal mengubah status");
    }
};
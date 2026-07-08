const API_URL = "http://localhost:3000/api";

// ==========================================================
// 1. DASHBOARD SERVICE
// ==========================================================
export async function getDashboardData(){
    const res = await fetch(`${API_URL}/dashboard`);
    if(!res.ok){
        throw new Error("Dashboard API Error");
    }
    return await res.json();
}

// ==========================================================
// 2. TICKETS SERVICE (KONEKSI SPREADSHEET BOT)
// ==========================================================
export async function getTickets() {
    const res = await fetch(`${API_URL}/tickets`);
    if (!res.ok) {
        throw new Error("Gagal mengambil data tiket");
    }
    return await res.json();
}

export async function updateTicketStatus(id, status) {
    const res = await fetch(`${API_URL}/tickets/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
    });
    if (!res.ok) {
        throw new Error("Gagal memperbarui status tiket");
    }
    return await res.json();
}

// ==========================================================
// 3. SOP KNOWLEDGE BASE SERVICE (KONEKSI BERKAS SOP.JSON)
// ==========================================================
export async function getSOP() {
    const res = await fetch(`${API_URL}/sop`);
    if (!res.ok) {
        throw new Error("Gagal memuat database SOP");
    }
    return await res.json();
}

export async function saveSOP(data) {
    const res = await fetch(`${API_URL}/sop`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });
    if (!res.ok) {
        throw new Error("Gagal memproses data SOP");
    }
    return await res.json();
}

export async function deleteSOP(id) {
    const res = await fetch(`${API_URL}/sop/${id}`, {
        method: "DELETE"
    });
    if (!res.ok) {
        throw new Error("Gagal menghapus SOP dari sistem");
    }
    return await res.json();
}
import { Dashboard } from "../pages/Dashboard.js";
import { Ticket } from "../pages/ticket.js";
import { SOP } from "../pages/sop.js"; 
import { Settings } from "../pages/settings.js"; 
import { Statistik } from "../pages/Statistik.js"; // 1. MENGIMPOR FILE STATISTIK BARU

export const routes = {
    dashboard: Dashboard,
    ticket: Ticket,
    sop: SOP, 

    // 2. KUNCI PERBAIKAN: Ganti fungsi arrow coming soon lama dengan memanggil komponen Statistik asli
    statistik: Statistik,
    
    settings: Settings 
};
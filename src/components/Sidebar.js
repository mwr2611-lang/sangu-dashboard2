export function Sidebar() {

    return `

    <aside class="sidebar">

        <h2>SANGU</h2>

        <div class="menu">

            <div onclick="navigate('dashboard')">📊 Dashboard</div>

            <div onclick="navigate('ticket')">🎫 Ticket</div>

            <div onclick="navigate('sop')">📘 SOP</div>

            <div onclick="navigate('statistik')">📈 Statistik</div>

            <div onclick="navigate('settings')">⚙ Pengaturan</div>

        </div>

    </aside>

    `;

}
export function MainLayout(content) {
    return `
    <div class="layout">

        <aside class="sidebar">

            <h2>🎫 Sangu Lirboyo</h2>

            <ul>
                <li onclick="navigate('dashboard')">📊 Dashboard</li>
                <li onclick="navigate('ticket')">🎟️ Tickets</li> 
                <li onclick="navigate('sop')">🧠 SOP</li> 
                <li onclick="navigate('statistik')">📈 Statistik</li> <!-- 1. DI SINI TEMPATNYA -->
                <li onclick="navigate('settings')">⚙️ Settings</li>
            </ul>

        </aside>

        <div class="main-area">

            <header class="topbar">

                <div class="title">
                    Dashboard
                </div>

                <div class="topbar-right">
                    <span id="clock"></span>
                </div>

            </header>

            <div class="content">

                ${content}

            </div>

        </div>

    </div>
    `;
}
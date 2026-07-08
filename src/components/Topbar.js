export function Topbar() {
    return `
        <div class="topbar" style="display: flex; justify-content: space-between; align-items: center; background: #0f172a; padding: 15px 35px; border-bottom: 2px solid #1e293b; height: 75px; box-shadow: 0 4px 20px rgba(0,0,0,0.15);">
            
            <div>
                <h2 style="margin: 0; font-size: 18px; color: #f8fafc; font-weight: 800; letter-spacing: 0.5px;">SANGU CONTROL CENTER</h2>
                <small style="color: #38bdf8; font-weight: 700; font-size: 11px; text-transform: uppercase; letter-spacing: 1px;">📡 Dashboard Monitoring Real-Time</small>
            </div>
            
            <div class="topbar-right" style="display: flex; align-items: center; gap: 16px;">
                
                <div class="advanced-status-badge">
                    <div class="radar-container">
                        <div class="radar-dot"></div>
                        <div class="radar-pulse"></div>
                    </div>
                    <span id="bot-status">BOT ACTIVE</span>
                </div>

                <div class="advanced-clock-panel">
                    <div class="clock-matrix-icon">
                        <span class="matrix-blink">SYS</span>
                    </div>
                    <span id="clock">00:00:00</span>
                </div>
                
            </div>
        </div>
    `;
}
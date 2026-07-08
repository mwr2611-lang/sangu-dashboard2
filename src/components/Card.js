export function Card(config) {

    return `

    <div class="card">

        <div class="card-icon">

            ${config.icon}

        </div>

        <div class="card-body">

            <h3>${config.title}</h3>

            <h2>${config.value}</h2>

            <small>${config.subtitle || ""}</small>

        </div>

    </div>

    `;

}
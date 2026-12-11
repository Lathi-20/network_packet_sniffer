
const table = document.getElementById("packetTable");

let packets = [];
let lastPacketId = 0;
let captureActive = false;

// Get HTML elements
const searchInput = document.getElementById("searchInput");
const protocolFilter = document.getElementById("protocolFilter");
const portFilter = document.getElementById("portFilter");

const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");


// Render captured packets
function renderPackets(data) {
    table.innerHTML = "";

    data.forEach(packet => {
        const row = document.createElement("tr");

        // Basic packet information + ports
        const values = [
            packet.id,
            packet.src,
            packet.dest,
            packet.src_port ?? "-",
            packet.dest_port ?? "-"
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value ?? "-";
            row.appendChild(cell);
        });

        // Protocol
        const protocolCell = document.createElement("td");
        const badge = document.createElement("span");

        badge.className = "protocol " + packet.protocol;
        badge.textContent = packet.protocol;

        protocolCell.appendChild(badge);
        row.appendChild(protocolCell);

        // Packet size
        const sizeCell = document.createElement("td");
        sizeCell.textContent = packet.size + " B";
        row.appendChild(sizeCell);

        // Status
        const statusCell = document.createElement("td");
        statusCell.className = "packet-status";
        statusCell.textContent = "● Captured";
        row.appendChild(statusCell);

        table.appendChild(row);
    });

    document.getElementById("packetCount").textContent =
        `Showing ${data.length} packets`;
}


// Advanced packet filtering
function filterPackets() {

    const search = searchInput.value.trim().toLowerCase();
    const protocol = protocolFilter.value;
    const port = portFilter.value.trim();

    const filtered = packets.filter(packet => {

        // Search source and destination IP
        const matchesSearch =
            String(packet.src || "").toLowerCase().includes(search) ||
            String(packet.dest || "").toLowerCase().includes(search);

        // Protocol filter
        const matchesProtocol =
            protocol === "ALL" ||
            packet.protocol === protocol;

        // Port filter
        const sourcePort = String(
            packet.src_port ?? packet.sport ?? ""
        );

        const destinationPort = String(
            packet.dest_port ?? packet.dport ?? ""
        );

        const matchesPort =
            port === "" ||
            sourcePort === port ||
            destinationPort === port;

        return matchesSearch && matchesProtocol && matchesPort;
    });

    renderPackets(filtered);
}


// Filter event listeners
searchInput.addEventListener("input", filterPackets);
protocolFilter.addEventListener("change", filterPackets);
portFilter.addEventListener("input", filterPackets);


// Network traffic chart
const trafficChart = new Chart(
    document.getElementById("trafficChart"),
    {
        type: "line",

        data: {
            labels: [],

            datasets: [{
                label: "Packets",
                data: [],
                borderColor: "#9180ff",
                backgroundColor: "rgba(145,128,255,0.12)",
                fill: true,
                tension: 0.4,
                pointRadius: 3
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {
                x: {
                    grid: { color: "#243149" },
                    ticks: { color: "#8493aa" }
                },

                y: {
                    beginAtZero: true,
                    grid: { color: "#243149" },
                    ticks: { color: "#8493aa" }
                }
            }
        }
    }
);


// Protocol distribution chart
const protocolChart = new Chart(
    document.getElementById("protocolChart"),
    {
        type: "doughnut",

        data: {
            labels: ["TCP", "UDP", "ICMP"],

            datasets: [{
                data: [0, 0, 0],

                backgroundColor: [
                    "#9180ff",
                    "#39b9ef",
                    "#39d6a0"
                ],

                borderWidth: 0,
                hoverOffset: 8
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "72%",

            plugins: {
                legend: {
                    display: false
                }
            }
        }
    }
);


// Update dashboard statistics
function updateStats(stats) {

    document.getElementById("totalPackets").textContent =
        stats.total.toLocaleString();

    document.getElementById("tcpPackets").textContent =
        stats.TCP.toLocaleString();

    document.getElementById("udpPackets").textContent =
        stats.UDP.toLocaleString();

    document.getElementById("icmpPackets").textContent =
        stats.ICMP.toLocaleString();

    protocolChart.data.datasets[0].data = [
        stats.TCP,
        stats.UDP,
        stats.ICMP
    ];

    protocolChart.update();
}


// Fetch actual packets from Flask
async function fetchPackets() {

    try {

        const response = await fetch("/api/packets");

        if (!response.ok) {
            throw new Error("Unable to fetch packets");
        }

        const data = await response.json();

        // Find newly captured packets
        const newPackets = data.filter(
            packet => packet.id > lastPacketId
        );

        if (newPackets.length > 0) {

            lastPacketId = Math.max(
                lastPacketId,
                ...newPackets.map(packet => packet.id)
            );

            const time = new Date().toLocaleTimeString();

            trafficChart.data.labels.push(time);

            trafficChart.data.datasets[0].data.push(
                newPackets.length
            );

            // Keep only latest 10 chart entries
            if (trafficChart.data.labels.length > 10) {
                trafficChart.data.labels.shift();
                trafficChart.data.datasets[0].data.shift();
            }

            trafficChart.update();
        }

        // Store latest packets
        packets = data.slice(-20).reverse();

        // Apply active filters
        filterPackets();

        // Fetch statistics
        const statsResponse = await fetch("/api/stats");

        if (!statsResponse.ok) {
            throw new Error("Unable to fetch statistics");
        }

        const stats = await statsResponse.json();

        updateStats(stats);

    } catch (error) {

        console.error("Dashboard error:", error);

    }
}


// Start packet capture
startBtn.addEventListener("click", async () => {

    startBtn.disabled = true;

    try {

        const response = await fetch("/api/start", {
            method: "POST"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        captureActive = true;
        stopBtn.disabled = false;

        console.log(result.message);

        fetchPackets();

    } catch (error) {

        alert("Capture failed: " + error.message);
        startBtn.disabled = false;

    }

});


// Stop packet capture
stopBtn.addEventListener("click", async () => {

    stopBtn.disabled = true;

    try {

        const response = await fetch("/api/stop", {
            method: "POST"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        captureActive = false;
        startBtn.disabled = false;

        console.log(result.message);

    } catch (error) {

        alert("Unable to stop capture: " + error.message);
        stopBtn.disabled = false;

    }

});


// Poll backend while capture is active
setInterval(() => {

    if (captureActive) {
        fetchPackets();
    }

}, 1500);


// Initial dashboard setup
startBtn.disabled = false;
stopBtn.disabled = true;

fetchPackets();

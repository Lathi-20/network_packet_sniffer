# NetWatch – Network Packet Sniffer

A Python-based network monitoring tool that captures and analyzes network packet metadata through a real-time web dashboard.

## Internship Details

- **Intern  ID:** CIS467
- **Full name:** Lathikka M
- **No. of weeks:** 4 Weeks
- **Project scope:** Capturing, monitoring, and analyzing network packet metadata with protocol identification, IP and port detection, and real-time visualization.

## Features

- Real-time network packet capture using Scapy.
- TCP, UDP, ICMP, ARP and OTHER protocol identification.
- Source and destination IP address detection.
- TCP/UDP port identification.
- Packet filtering by IP, protocol and port.
- Cumulative packet statistics.
- Live traffic visualization using Chart.js.
- Displays the latest 20 packets.

## Technologies Used

Python | Flask | Scapy | HTML | CSS | JavaScript | Chart.js | Npcap

## Project Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Live Packet Viewing
![Live Packets](screenshots/live-packet-viewing.png)

### Packet Filtering
![Packet Filtering](screenshots/packet-filtering.png)

## Installation & Execution

```bash
git clone https://github.com/Lathi-20/network_packet_sniffer.git
cd network_packet_sniffer
pip install -r requirements.txt
python app.py
```

Open `http://127.0.0.1:5000` in your browser.

**Note:** Npcap and appropriate permissions may be required on Windows.

## Learning Outcomes

- Practical understanding of network packet capture.
- Network protocol and port analysis.
- Python-based cybersecurity tool development.
- Flask API and frontend integration.

## Ethical Usage

For educational purposes and authorized network monitoring only. The application analyzes packet metadata, not application payload contents.


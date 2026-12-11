# NetWatch – Project Documentation

## 1. Project Overview
NetWatch is a Python-based Network Packet Sniffer developed to capture and monitor network packet metadata through a web-based dashboard.


## 3. Technologies Used
- Python
- Flask
- Scapy
- HTML
- CSS
- JavaScript
- Chart.js
- Npcap

## 4. Project Modules

**Packet Capture:** Captures IP and ARP packets using Scapy.

**Packet Analysis:** Extracts source IP, destination IP, protocol, port numbers and packet size.

**Protocol Identification:** Identifies TCP, UDP, ICMP, ARP and OTHER protocols.

**Packet Filtering:** Filters packets using IP addresses, protocols and port numbers.

**Dashboard:** Displays packet statistics, live packet information and traffic charts.

## 5. System Workflow
1. User starts packet capture from the dashboard.
2. Scapy captures network packets.
3. Python analyzes packet metadata.
4. Flask provides packet information through API endpoints.
5. JavaScript updates the dashboard.
6. Users can filter packets and monitor network activity.
7. User stops capture through the dashboard.

## 6. API Endpoints

| Endpoint | Method | Function |
|---|---|---|
| `/api/start` | POST | Starts packet capture |
| `/api/stop` | POST | Stops packet capture |
| `/api/packets` | GET | Retrieves packet records |
| `/api/stats` | GET | Retrieves packet statistics |

## 7. Packet Storage
- Latest 100 packet records are maintained in backend memory.
- Latest 20 packets are displayed in the dashboard.
- Total packet statistics are maintained cumulatively while the server runs.

## 8. Execution Steps

1. Install Python and Npcap.
2. Install project dependencies:

```bash
pip install -r requirements.txt
```

3. Run the application:

```bash
python app.py
```

4. Open the browser:

```text
http://127.0.0.1:5000
```

5. Click **Start Capture** to monitor packets.

## 9. Security Note
This project is intended for educational purposes and authorized network monitoring only. It analyzes packet metadata without inspecting application payload contents.

## 10. Learning Outcomes
- Understanding network packet capture.
- Identifying network protocols.
- Analyzing IP addresses and port numbers.
- Developing a cybersecurity monitoring dashboard.
- Integrating Flask backend with a web frontend.
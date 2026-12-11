
from flask import Flask, jsonify, send_from_directory
from threading import Lock
from scapy.all import AsyncSniffer, conf
from packet_sniffer import analyze_packet, get_packets, get_stats

app = Flask(__name__)

sniffer = None
capture_lock = Lock()


# Serve frontend
@app.route("/")
def home():
    return send_from_directory(app.root_path, "index.html")


@app.route("/style.css")
def css():
    return send_from_directory(app.root_path, "style.css")


@app.route("/script.js")
def javascript():
    return send_from_directory(app.root_path, "script.js")


# Start packet capture
@app.route("/api/start", methods=["POST"])
def start_capture():
    global sniffer

    with capture_lock:
        if sniffer and sniffer.running:
            return jsonify({
                "status": "success",
                "message": "Capture already running"
            })

        try:
            sniffer = AsyncSniffer(
                iface=conf.iface,
                prn=analyze_packet,
                store=False,
                filter="ip or arp"
            )

            sniffer.start()

            return jsonify({
                "status": "success",
                "message": "Packet capture started"
            })

        except Exception as error:
            sniffer = None

            return jsonify({
                "status": "error",
                "message": str(error)
            }), 500


# Stop packet capture
@app.route("/api/stop", methods=["POST"])
def stop_capture():
    global sniffer

    with capture_lock:
        if sniffer and sniffer.running:
            sniffer.stop()

        sniffer = None

    return jsonify({
        "status": "success",
        "message": "Packet capture stopped"
    })


# Get captured packets
@app.route("/api/packets")
def packet_data():
    return jsonify(get_packets())


# Get protocol statistics
@app.route("/api/stats")
def statistics():
    return jsonify(get_stats(
        
    ))

    counts = {
        "total": len(data),
        "TCP": 0,
        "UDP": 0,
        "ICMP": 0,
        "ARP": 0,
        "OTHER": 0
    }

    for packet in data:
        protocol = packet["protocol"]
        counts[protocol] = counts.get(protocol, 0) + 1

    return jsonify(counts)


if __name__ == "__main__":
    print("Network Packet Sniffer starting...")
    print("Interface:", conf.iface)

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )


from scapy.all import sniff, IP, TCP, UDP, ICMP, ARP
from scapy.config import conf
from datetime import datetime
from threading import Lock

packets = []
packet_lock = Lock()

MAX_PACKETS = 100

# Cumulative statistics
total_stats = {
    "total": 0,
    "TCP": 0,
    "UDP": 0,
    "ICMP": 0,
    "ARP": 0,
    "OTHER": 0
}


def analyze_packet(packet):
    try:
        source = "Unknown"
        destination = "Unknown"
        protocol = "OTHER"

        source_port = None
        destination_port = None

        # Extract IP addresses
        if IP in packet:
            source = packet[IP].src
            destination = packet[IP].dst

        elif ARP in packet:
            source = packet[ARP].psrc
            destination = packet[ARP].pdst

        # Identify protocol and ports
        if TCP in packet:
            protocol = "TCP"
            source_port = packet[TCP].sport
            destination_port = packet[TCP].dport

        elif UDP in packet:
            protocol = "UDP"
            source_port = packet[UDP].sport
            destination_port = packet[UDP].dport

        elif ICMP in packet:
            protocol = "ICMP"

        elif ARP in packet:
            protocol = "ARP"

        packet_info = {
            "id": None,
            "src": source,
            "dest": destination,
            "src_port": source_port,
            "dest_port": destination_port,
            "protocol": protocol,
            "size": len(packet),
            "time": datetime.now().strftime("%H:%M:%S")
        }

        with packet_lock:

            # Update cumulative statistics
            total_stats["total"] += 1
            total_stats[protocol] += 1

            # Generate packet ID
            packet_info["id"] = total_stats["total"]

            # Store latest packet records
            packets.append(packet_info)

            if len(packets) > MAX_PACKETS:
                packets.pop(0)

        print(
            f"[{protocol}] {source} -> {destination} "
            f"| Ports: {source_port} -> {destination_port} "
            f"| Size: {len(packet)} bytes"
        )

    except Exception as error:
        print("Packet analysis error:", error)


def get_packets():
    with packet_lock:
        return list(packets)


def get_stats():
    with packet_lock:
        return total_stats.copy()


def start_capture():
    print("Starting network packet capture...")
    print("Interface:", conf.iface)

    sniff(
        iface=conf.iface,
        prn=analyze_packet,
        store=False,
        filter="ip or arp"
    )

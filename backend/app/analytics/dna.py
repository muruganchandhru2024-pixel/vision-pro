class TrafficDNAAnalyzer:
    """
    Computes a multi-dimensional behavioral signature ('Traffic DNA') of an observed traffic corridor.
    Normalized 0 - 100 for radar charts.
    Note: As specified in Section 20, Traffic DNA is a descriptive visual fingerprint,
    not a scientifically standardized international classification.
    """

    @staticmethod
    def compute(
        class_counts: dict[str, int],
        direction_counts: dict[str, int],
        flow_rate_vpm: float,
        time_series: list[dict]
    ) -> dict[str, float]:
        total_vehicles = sum(class_counts.values())
        if total_vehicles == 0:
            return {
                "commercial_share": 0.0,
                "two_wheeler_share": 0.0,
                "peak_intensity": 0.0,
                "directional_symmetry": 100.0,
                "flow_consistency": 50.0,
                "congestion_pressure": 0.0,
            }

        # 1. Commercial Vehicle Share (Bus + Truck)
        commercial_count = class_counts.get("bus", 0) + class_counts.get("truck", 0)
        commercial_share = round((commercial_count / total_vehicles) * 100.0, 1)

        # 2. Two-Wheeler Share (Motorcycles + Bicycles)
        two_wheeler_count = class_counts.get("motorcycle", 0) + class_counts.get("bicycle", 0)
        two_wheeler_share = round((two_wheeler_count / total_vehicles) * 100.0, 1)

        # 3. Directional Symmetry
        dirs = list(direction_counts.values())
        if len(dirs) >= 2 and sum(dirs) > 0:
            diff = abs(dirs[0] - dirs[1])
            directional_symmetry = max(0.0, round(100.0 - (diff / sum(dirs) * 100.0), 1))
        else:
            directional_symmetry = 85.0

        # 4. Peak Intensity
        visible_counts = [pt.get("visible_vehicle_count", 0) for pt in time_series] if time_series else [total_vehicles]
        max_visible = max(visible_counts) if visible_counts else 0
        peak_intensity = min(100.0, round((max_visible / 20.0) * 100.0, 1))

        # 5. Flow Consistency (variance measure)
        if len(visible_counts) > 2:
            import statistics
            stdev = statistics.pstdev(visible_counts)
            flow_consistency = max(10.0, min(100.0, round(100.0 - (stdev * 10.0), 1)))
        else:
            flow_consistency = 75.0

        # 6. Congestion Pressure
        high_severe_count = sum(1 for pt in time_series if pt.get("congestion_level") in ["High", "Severe"])
        congestion_pressure = min(100.0, round((high_severe_count / max(1, len(time_series))) * 100.0, 1))

        return {
            "commercial_share": commercial_share,
            "two_wheeler_share": two_wheeler_share,
            "peak_intensity": peak_intensity,
            "directional_symmetry": directional_symmetry,
            "flow_consistency": flow_consistency,
            "congestion_pressure": congestion_pressure,
        }

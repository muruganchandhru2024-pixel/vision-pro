from typing import Optional

class TrafficFlowAnalyzer:
    @staticmethod
    def calculate_flow_rate_vpm(total_crossed: int, duration_seconds: float) -> float:
        """
        Calculates flow rate in Vehicles Per Minute (VPM).
        """
        if duration_seconds <= 0:
            return 0.0
        return round((total_crossed / duration_seconds) * 60.0, 1)

    @staticmethod
    def find_peak_interval(time_series: list[dict], bucket_seconds: int = 15) -> str:
        """
        Groups traffic events into time windows to identify the interval with the highest traffic activity.
        """
        if not time_series:
            return "N/A"

        buckets: dict[int, int] = {}
        for pt in time_series:
            t = pt.get("timestamp_sec", 0.0)
            bucket_idx = int(t // bucket_seconds)
            buckets[bucket_idx] = buckets.get(bucket_idx, 0) + pt.get("visible_vehicle_count", 0)

        if not buckets:
            return "N/A"

        peak_bucket = max(buckets.items(), key=lambda item: item[1])[0]
        start_sec = peak_bucket * bucket_seconds
        end_sec = start_sec + bucket_seconds

        start_min = int(start_sec // 60)
        start_rem = int(start_sec % 60)
        end_min = int(end_sec // 60)
        end_rem = int(end_sec % 60)

        return f"{start_min:02d}:{start_rem:02d} - {end_min:02d}:{end_rem:02d}"

import numpy as np
import pandas as pd
import logging
from typing import List, Dict, Any, Tuple
from sklearn.ensemble import IsolationForest
from sklearn.cluster import DBSCAN
from app.models.schemas import MLAnomalyResult
from app.telemetry.signoz_client import signoz_client
import asyncio

logger = logging.getLogger("ObserveAI.MLAnomalyEngine")

class MLAnomalyEngine:
    def __init__(self):
        self.iso_forest = IsolationForest(contamination=0.15, random_state=42)
        
    def calculate_zscores(self, metrics_data: Dict[str, float], baselines: Dict[str, Tuple[float, float]]) -> Dict[str, float]:
        """
        Calculates Z-scores for metrics against dynamically calculated (mean, std) baselines.
        """
        z_scores = {}
        for metric_name, value in metrics_data.items():
            if metric_name in baselines:
                mean, std = baselines[metric_name]
                if std > 0:
                    z = (value - mean) / std
                else:
                    z = 0.0
                z_scores[metric_name] = round(z, 2)
            else:
                z_scores[metric_name] = 0.0
        return z_scores

    def detect_multidimensional_anomaly(self, feature_matrix: List[List[float]]) -> Tuple[bool, float]:
        """
        Uses Isolation Forest to detect anomalies across CPU, Latency, Error Rate, and Memory.
        """
        if len(feature_matrix) < 5:
            # Not enough data for isolation forest training, use simplified check
            return False, 0.0
        
        try:
            X = np.array(feature_matrix)
            self.iso_forest.fit(X)
            scores = self.iso_forest.decision_function(X)
            preds = self.iso_forest.predict(X)
            
            # Analysis of latest point
            latest_score = float(scores[-1])
            latest_pred = int(preds[-1])
            
            is_anomaly = latest_pred == -1 or latest_score < -0.05
            anomaly_score = round(abs(min(0.0, latest_score)) * 10, 2)
            return is_anomaly, anomaly_score
        except Exception as e:
            logger.error(f"Isolation Forest error: {e}")
            return False, 0.0

    def cluster_log_incidents(self, log_messages: List[str]) -> Dict[str, List[str]]:
        """
        Clusters log messages using DBSCAN text feature extraction to group duplicate or related log spikes.
        """
        if not log_messages:
            return {}
        
        # Simple length and signature vectorization for lightweight fast execution
        features = []
        for msg in log_messages:
            words = len(msg.split())
            err_keywords = sum(1 for kw in ["error", "timeout", "exhausted", "failed", "refused", "500", "504", "fatal", "oom"] if kw in msg.lower())
            length = len(msg)
            features.append([words, err_keywords, length])
            
        X = np.array(features)
        dbscan = DBSCAN(eps=2.5, min_samples=1)
        try:
            labels = dbscan.fit_predict(X)
        except Exception:
            labels = [0] * len(log_messages)
        
        clusters = {}
        for idx, label in enumerate(labels):
            cluster_key = f"Cluster_{label}"
            if cluster_key not in clusters:
                clusters[cluster_key] = []
            clusters[cluster_key].append(log_messages[idx])
            
        return clusters

    def analyze_service_telemetry(self, service_id: str, service_metrics: Dict[str, float], logs: List[str]) -> MLAnomalyResult:
        """
        Combines Isolation Forest, dynamic Z-score, and DBSCAN into a unified ML analysis response.
        """
        # Fetch historical metrics for this service from the last 30 minutes to build dynamic baselines
        try:
            loop = asyncio.get_event_loop()
            if loop.is_running():
                # We are in an async context but calling a sync function, so we shouldn't use asyncio.run
                # Wait, uvicorn runs endpoints in threadpool, so there's no event loop in this thread
                pass
        except RuntimeError:
            pass
        history = asyncio.run(signoz_client.get_metrics(service_name=service_id, minutes=30))
        
        # Parse history into df
        baselines = {}
        feature_matrix = []
        
        if history:
            df = pd.DataFrame(history)
            # Calculate mean and std for each metric type
            for metric_name in ["latency_ms", "error_rate", "cpu_percent", "memory_percent", "db_connections"]:
                sub = df[df["metric_name"] == metric_name]
                if not sub.empty:
                    mean = sub["value"].mean()
                    std = sub["value"].std()
                    baselines[metric_name] = (mean, std if pd.notnull(std) else 0.0)
                else:
                    # Fallback to sensible defaults if metric not found
                    baselines[metric_name] = (45.0, 10.0) if metric_name == "latency_ms" else (0.01, 0.005)
            
            # Construct feature matrix for Isolation Forest check over history
            # Pivot the dataframe to get chronological metric intervals
            df["time_bucket"] = df["timestamp"].apply(lambda x: x[:16]) # Minute bucket
            pivoted = df.pivot_table(index="time_bucket", columns="metric_name", values="value", aggfunc="mean").ffill().fillna(0.0)
            
            for index, row in pivoted.iterrows():
                row_feats = [
                    row.get("latency_ms", 45.0),
                    row.get("error_rate", 0.01) * 100,
                    row.get("cpu_percent", 35.0),
                    row.get("memory_percent", 40.0)
                ]
                feature_matrix.append(row_feats)
        else:
            # Default fallback baselines
            baselines = {
                "latency_ms": (45.0, 15.0),
                "error_rate": (0.01, 0.005),
                "cpu_percent": (35.0, 10.0),
                "memory_percent": (40.0, 8.0),
                "db_connections": (12.0, 4.0)
            }
            
        # Add the current metric point to feature matrix
        current_feat = [
            service_metrics.get("latency_ms", 45.0),
            service_metrics.get("error_rate", 0.01) * 100,
            service_metrics.get("cpu_percent", 35.0),
            service_metrics.get("memory_percent", 40.0)
        ]
        
        # If feature matrix is too small, seed it with normal baseline samples to train Isolation Forest
        if len(feature_matrix) < 5:
            feature_matrix = [
                [40.0, 1.0, 30.0, 38.0],
                [42.0, 0.5, 32.0, 39.0],
                [45.0, 0.8, 35.0, 40.0],
                [43.0, 1.2, 34.0, 41.0],
                current_feat
            ]
        else:
            feature_matrix.append(current_feat)
            
        z_scores = self.calculate_zscores(service_metrics, baselines)
        iso_anomaly, score = self.detect_multidimensional_anomaly(feature_matrix)
        
        suspect_metrics = [k for k, v in z_scores.items() if abs(v) > 2.0]
        anomaly_types = []
        
        if z_scores.get("latency_ms", 0) > 2.5:
            anomaly_types.append("Latency Spike (Z-Score > 2.5)")
        if z_scores.get("error_rate", 0) > 2.5:
            anomaly_types.append("Error Rate Surge (Z-Score > 2.5)")
        if z_scores.get("memory_percent", 0) > 2.5:
            anomaly_types.append("Memory Consumption Anomaly (Z-Score > 2.5)")
        if iso_anomaly:
            anomaly_types.append("Isolation Forest Multidimensional Anomaly")
            
        return MLAnomalyResult(
            anomaly_detected=iso_anomaly or len(suspect_metrics) > 0,
            score=score if score > 0 else (0.85 if len(suspect_metrics) > 0 else 0.1),
            anomaly_types=anomaly_types if anomaly_types else ["Normal Baseline"],
            suspect_metrics=suspect_metrics,
            z_scores=z_scores
        )

ml_engine = MLAnomalyEngine()

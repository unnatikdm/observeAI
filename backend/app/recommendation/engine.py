from app.models.schemas import OperationalRunbookResponse, RunbookStep
from app.ai.reasoner import ai_reasoner

class RecommendationEngine:
    def generate_runbook(
        self,
        scenario: str,
        infrastructure: str = "Kubernetes",
        cloud_provider: str = "AWS",
        container_platform: str = "EKS"
    ) -> OperationalRunbookResponse:
        
        infra = infrastructure or "Kubernetes"
        cloud = cloud_provider or "AWS"
        container = container_platform or "EKS"

        # Fetch live incident diagnostics
        investigation = ai_reasoner.generate_investigation(scenario)
        suspect = investigation.suspect_service
        root_cause = investigation.root_cause
        explanation = investigation.technical_explanation.lower()

        if suspect == "None" or not investigation.affected_services:
            return OperationalRunbookResponse(
                runbook_id="RBK-2026-0000",
                incident_id="INC-2026-0000",
                target_service="None",
                root_cause="No active incident",
                infrastructure=infra,
                cloud_provider=cloud,
                container_platform=container,
                severity="P4 - Low",
                recovery_steps=[],
                risk_level="Low",
                estimated_recovery_time_mins=0,
                total_confidence=1.00,
                validation_checklist=["All baseline metrics healthy"],
                rollback_strategy="None",
                auto_remediation_available=False
            )

        # Build dynamic runbook steps based on incident type
        steps = []
        validation_checklist = []
        rollback_strategy = ""
        risk_level = "Low"
        est_recovery_time = 5

        # Check if DB pool exhaustion
        if "connection" in explanation or "pool" in explanation or "sql" in explanation or "timeout" in explanation:
            if infra == "Kubernetes":
                step1_cmd = f"kubectl set env deployment/{suspect} DB_POOL_SIZE=50 DB_MAX_OVERFLOW=30 -n production --context={cloud.lower()}-{container.lower()}"
                rollback_plan = f"kubectl rollout undo deployment/{suspect} -n production"
            elif infra == "AWS ECS":
                step1_cmd = f"aws ecs update-service --cluster prod-{cloud.lower()} --service {suspect} --task-definition {suspect}-expanded-dbpool"
                rollback_plan = f"aws ecs update-service --cluster prod-aws --service {suspect} --task-definition {suspect}-previous"
            else:
                step1_cmd = f"systemctl restart {suspect} && sed -i 's/DB_POOL_SIZE=20/DB_POOL_SIZE=50/g' /etc/{suspect}/env"
                rollback_plan = f"sed -i 's/DB_POOL_SIZE=50/DB_POOL_SIZE=20/g' /etc/{suspect}/env && systemctl restart {suspect}"

            steps.append(
                RunbookStep(
                    step_number=1,
                    action=f"Scale Connection Pool on {container} / {cloud}",
                    command=step1_cmd,
                    target_service=suspect,
                    description=f"Expand database connection pool limits from 20 to 50 on {infra} to eliminate active queue lock contention.",
                    risk="LOW",
                    estimated_time_mins=2,
                    prerequisites=[
                        f"Admin access to {cloud} {container} cluster",
                        "Database server capacity check"
                    ],
                    validation_check="Active DB connection gauge < 70% capacity (35/50 connections)",
                    rollback_plan=rollback_plan,
                    confidence_score=0.96
                )
            )

            steps.append(
                RunbookStep(
                    step_number=2,
                    action="Terminate Stale Idle Transactions",
                    command="SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE state = 'idle in transaction' AND state_change < NOW() - INTERVAL '2 minutes';",
                    target_service="postgres-db",
                    description="Clear uncommitted zombie database backend connections causing lock blockages.",
                    risk="MEDIUM",
                    estimated_time_mins=1,
                    prerequisites=["DB Superuser or pg_signal_backend privileges"],
                    validation_check="pg_stat_activity count for 'idle in transaction' returns 0",
                    rollback_plan="No rollback required (releasing zombie locks is safe)",
                    confidence_score=0.92
                )
            )
            
            validation_checklist = [
                f"Verify {suspect} active connections drop below 40/50 (< 80% pool usage)",
                "Ensure API Gateway HTTP 504 error rate returns to 0.00%",
                "Confirm transaction latency returns to nominal baseline < 50ms"
            ]
            rollback_strategy = f"If connection lock contention persists on {cloud}, execute rolling pod reset: {rollback_plan}"
            risk_level = "Medium"
            est_recovery_time = 6

        # Check if memory leak
        elif "memory" in explanation or "heap" in explanation or "oom" in explanation:
            if infra == "Kubernetes":
                step1_cmd = f"kubectl rollout undo deployment/{suspect} -n production"
                rollback_plan = f"kubectl rollout restart deployment/{suspect} -n production"
            elif infra == "AWS ECS":
                step1_cmd = f"aws ecs update-service --cluster prod-aws --service {suspect} --task-definition {suspect}-previous"
                rollback_plan = f"aws ecs update-service --cluster prod-aws --service {suspect} --task-definition {suspect}-current"
            else:
                step1_cmd = f"docker service update --image {suspect}:stable prod_{suspect}"
                rollback_plan = f"docker service update --image {suspect}:latest prod_{suspect}"

            steps.append(
                RunbookStep(
                    step_number=1,
                    action=f"Rollback {suspect.title()} Service Release",
                    command=step1_cmd,
                    target_service=suspect,
                    description=f"Instantly revert {suspect} deployment to previous stable release on {infra} to clear memory leak.",
                    risk="LOW",
                    estimated_time_mins=2,
                    prerequisites=[f"Deployment authorization permissions on {cloud}"],
                    validation_check="Heap RAM utilization stabilizes below 50% on pods",
                    rollback_plan=rollback_plan,
                    confidence_score=0.98
                )
            )

            steps.append(
                RunbookStep(
                    step_number=2,
                    action="Capture Heap Dump for Diagnostic Analysis",
                    command=f"kubectl exec -it $(kubectl get pods -l app={suspect} -o jsonpath='{{.items[0].metadata.name}}') -- jcmd 1 GC.heap_dump /tmp/heap_dump.hprof",
                    target_service=suspect,
                    description="Persist JVM heap snapshot artifact before terminating leaking pods for root cause engineering review.",
                    risk="LOW",
                    estimated_time_mins=2,
                    prerequisites=["Container terminal exec access"],
                    validation_check="Heap dump artifact written to persistent storage bucket",
                    rollback_plan="No rollback required",
                    confidence_score=0.95
                )
            )
            
            validation_checklist = [
                f"Verify {suspect} RAM usage stabilizes below heap limit threshold (< 70% usage)",
                "Confirm gateway socket connection drops return to 0%",
                "Ensure client authentication request success rate reaches > 99.9%"
            ]
            rollback_strategy = f"Scale {suspect} replicas temporarily while rollback propagates: {rollback_plan}"
            risk_level = "Low"
            est_recovery_time = 4

        # Check if generic CPU/error spikes
        else:
            if infra == "Kubernetes":
                step1_cmd = f"kubectl scale deployment/{suspect} --replicas=5 -n production"
                rollback_plan = f"kubectl scale deployment/{suspect} --replicas=2 -n production"
                step2_cmd = f"kubectl rollout restart deployment/{suspect} -n production"
            else:
                step1_cmd = f"docker service scale prod_{suspect}=5"
                rollback_plan = f"docker service scale prod_{suspect}=2"
                step2_cmd = f"docker service update --force prod_{suspect}"

            steps.append(
                RunbookStep(
                    step_number=1,
                    action="Horizontal Pod Scaling",
                    command=step1_cmd,
                    target_service=suspect,
                    description="Increase replica count to distribute load and lower transaction queue pressure.",
                    risk="LOW",
                    estimated_time_mins=2,
                    prerequisites=[f"Admin access to scale services"],
                    validation_check="Request queue latency stabilizes",
                    rollback_plan=rollback_plan,
                    confidence_score=0.94
                )
            )

            steps.append(
                RunbookStep(
                    step_number=2,
                    action="Graceful Pod Restart",
                    command=step2_cmd,
                    target_service=suspect,
                    description="Force rollout restart of application threads to release locked CPU registers.",
                    risk="LOW",
                    estimated_time_mins=2,
                    prerequisites=["Write permissions for deployment rollout"],
                    validation_check="CPU usage returns to nominal baseline limits",
                    rollback_plan="No rollback required",
                    confidence_score=0.91
                )
            )
            
            validation_checklist = [
                f"Ensure average CPU usage across scaled {suspect} pods is < 65%",
                "Verify API transaction processing rate stabilizes",
                "Ensure transaction latency matches historical average"
            ]
            rollback_strategy = f"Initiate downstream rate-limiting if CPU scaling fails: {rollback_plan}"
            risk_level = "Low"
            est_recovery_time = 4

        return OperationalRunbookResponse(
            runbook_id=f"RBK-2026-{hash(suspect) % 10000}",
            incident_id=investigation.incident_id,
            target_service=suspect,
            root_cause=root_cause,
            infrastructure=infra,
            cloud_provider=cloud,
            container_platform=container,
            severity="P1 - Critical" if "critical" in investigation.severity.lower() else "P2 - High",
            recovery_steps=steps,
            risk_level=risk_level,
            estimated_recovery_time_mins=est_recovery_time,
            total_confidence=investigation.confidence_score,
            validation_checklist=validation_checklist,
            rollback_strategy=rollback_strategy,
            auto_remediation_available=True
        )

recommendation_engine = RecommendationEngine()

import os

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.audit import AuditLog
from app.models.user import User
from app.schemas.fraud import (
    FraudAlertResponse,
    FraudAlertStatus,
    FraudAnalysisRequest,
)
from app.services.fraud_detection import FraudDetectionService
from app.utils.logger import logger
from app.utils.security import require_roles

router = APIRouter(prefix="/fraud", tags=["Fraud Detection"])


@router.get("/alerts", response_model=list[FraudAlertResponse])
async def get_fraud_alerts(limit: int = 50, db: Session = Depends(get_db)):
    """Get recent fraud alerts"""
    try:
        alerts = FraudDetectionService.get_recent_alerts(db, limit=limit)
        return alerts
    except Exception as e:
        logger.error(f"Error fetching fraud alerts: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to fetch fraud alerts"
        ) from e


@router.get("/alerts/{alert_id}", response_model=FraudAlertResponse)
async def get_fraud_alert(alert_id: int, db: Session = Depends(get_db)):
    """Get specific fraud alert"""
    alert = FraudDetectionService.get_alert_by_id(alert_id, db)
    if not alert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=f"Alert {alert_id} not found"
        )
    return alert


@router.post("/analyze", response_model=dict)
async def analyze_transaction(
    transaction_data: FraudAnalysisRequest, db: Session = Depends(get_db)
):
    """Analyze a transaction for fraud"""
    try:
        transaction_payload = transaction_data.model_dump()
        is_fraud, confidence, risk_indicators = FraudDetectionService.analyze_transaction(
            transaction_payload, db
        )

        # Create fraud alert if fraud detected
        if is_fraud:
            alert = FraudDetectionService.create_fraud_alert(
                transaction_payload, is_fraud, confidence, risk_indicators, db
            )
            alert_id = alert.id
        else:
            alert_id = None

        return {
            "is_fraud": is_fraud,
            "confidence": confidence,
            "risk_indicators": risk_indicators,
            "alert_id": alert_id,
        }
    except Exception as e:
        logger.error(f"Error analyzing transaction: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to analyze transaction",
        ) from e


@router.patch("/alerts/{alert_id}/status")
async def update_alert_status(
    alert_id: int,
    new_status: FraudAlertStatus = Query(..., alias="status"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["analyst", "admin"])),
):
    """Update fraud alert status"""
    alert = FraudDetectionService.update_alert_status(alert_id, new_status.value, db)
    if not alert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=f"Alert {alert_id} not found"
        )
    audit_log = AuditLog(
        actor_email=current_user.email,
        action="update_alert_status",
        entity_type="fraud_alert",
        entity_id=str(alert_id),
        details={"status": new_status.value},
    )
    db.add(audit_log)
    db.commit()
    return {"message": "Status updated successfully", "alert": alert}


@router.get("/rings")
async def get_fraud_rings(db: Session = Depends(get_db)):
    """Group flagged accounts that share a device or IP address"""
    links: dict[str, set[str]] = {}
    for alert in FraudDetectionService.get_recent_alerts(db, limit=200):
        data = alert.meta_data or {}
        for key, label in (("device_id", "Device"), ("ip_address", "IP")):
            if data.get(key):
                links.setdefault(f"{label} {data[key]}", set()).add(alert.customer_id)
    return [{"shared": k, "accounts": sorted(v)} for k, v in links.items() if len(v) > 1]


@router.get("/summary")
def get_case_summary(db: Session = Depends(get_db)):
    """Short case report for the latest alert. Uses Bedrock only if BEDROCK_MODEL_ID is set."""
    alerts = FraudDetectionService.get_recent_alerts(db, limit=1)
    if not alerts:
        return {"source": "none", "summary": "No alerts yet."}
    a = alerts[0]
    facts = (
        f"Customer {a.customer_id} attempted a payment of Rs {a.amount:,.0f}. "
        f"Risk score {a.risk_score}/100, status {a.status}. "
        f"Warning signs: {', '.join(a.indicators) or 'none recorded'}."
    )
    model_id = os.getenv("BEDROCK_MODEL_ID")
    if model_id:
        try:
            import boto3

            client = boto3.client("bedrock-runtime")
            reply = client.converse(
                modelId=model_id,
                messages=[{"role": "user", "content": [{"text":
                    "Write a 3 sentence fraud case note using only these facts, "
                    f"then suggest one next step. {facts}"}]}],
                inferenceConfig={"maxTokens": 250},
            )
            return {"source": "Amazon Bedrock", "summary": reply["output"]["message"]["content"][0]["text"]}
        except Exception as e:
            logger.error(f"Bedrock summary failed: {e}")
    return {"source": "Template", "summary": f"{facts} Next step: verify with the customer."}

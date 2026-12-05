from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session

from app.core.database import get_session
from app.core.deps import get_current_user
from app.models.user import User
from app.schemas.audit import NotificationRead
from app.services.notification_service import list_notifications, mark_read

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("", response_model=list[NotificationRead])
def get_my_notifications(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    return list_notifications(session, current_user.user_id)


@router.patch("/{notification_id}/read", response_model=NotificationRead)
def read_notification(
    notification_id: str,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    updated = mark_read(session, notification_id, current_user.user_id)
    if not updated:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Notification not found")
    return updated

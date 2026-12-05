from sqlmodel import Session, select

from app.models.audit import Notification
from app.models.enums import RoleName
from app.models.user import User


def notify_user(session: Session, user_id: str, message: str) -> None:
    session.add(Notification(user_id=user_id, message=message))
    session.commit()


def notify_role(session: Session, role: RoleName, message: str) -> None:
    users = session.exec(select(User).where(User.role == role, User.is_active == True)).all()  # noqa: E712
    for user in users:
        session.add(Notification(user_id=user.user_id, message=message))
    session.commit()


def list_notifications(session: Session, user_id: str) -> list[Notification]:
    statement = (
        select(Notification)
        .where(Notification.user_id == user_id)
        .order_by(Notification.created_at.desc())
    )
    return list(session.exec(statement))


def mark_read(session: Session, notification_id: str, user_id: str) -> Notification | None:
    notification = session.get(Notification, notification_id)
    if not notification or notification.user_id != user_id:
        return None
    notification.is_read = True
    session.add(notification)
    session.commit()
    session.refresh(notification)
    return notification

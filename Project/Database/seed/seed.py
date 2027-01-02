
"""
Seed demo police stations and demo user accounts.

Environment: Development only (synthetic data).

Instructions:
1. Navigate to the backend directory.
2. Activate the Python virtual environment.
3. Ensure that all database tables have been created by running:

       alembic upgrade head

4. Run this script using one of the following commands:

   Windows:
       python ..\database\seed\seed.py

   macOS / Linux:
       python ../database/seed/seed.py

This script is safe to run multiple times. Existing police stations
and user accounts are skipped to prevent duplicate records.

WARNING:
These are demonstration credentials. Never use them in a production
environment or for real user accounts.
"""

import sys
from pathlib import Path

# Add the backend directory to the Python module search path.
sys.path.insert(
    0,
    str(Path(__file__).resolve().parents[2] / "Backend")
)

from sqlalchemy import inspect  # noqa: E402
from sqlmodel import Session, select  # noqa: E402

from app.core.database import engine  # noqa: E402
from app.core.security import hash_password  # noqa: E402
from app.models.enums import RoleName  # noqa: E402
from app.models.station import PoliceStation  # noqa: E402
from app.models.user import User  # noqa: E402


# -------------------------------------------------------------------
# Demo Police Stations
# -------------------------------------------------------------------

DEMO_STATIONS = [
    ("Saddar Police Station", "Rawalpindi"),
    ("Abbottabad City Police Station", "Abbottabad"),
    ("Blue Area Police Station", "Islamabad"),
]


# -------------------------------------------------------------------
# Demo User Accounts
# -------------------------------------------------------------------

DEMO_USERS = [
    ("System Admin", "admin", "AdminPass123", RoleName.ADMIN),
    (
        "Supervisory Officer",
        "supervisor1",
        "Pass1234",
        RoleName.SUPERVISORY_OFFICER,
    ),
    (
        "Front Desk Officer",
        "officer1",
        "Pass1234",
        RoleName.POLICE_OFFICER,
    ),
    (
        "Investigating Officer One",
        "io1",
        "Pass1234",
        RoleName.INVESTIGATING_OFFICER,
    ),
    (
        "Investigating Officer Two",
        "io2",
        "Pass1234",
        RoleName.INVESTIGATING_OFFICER,
    ),
    (
        "Audit Review Officer",
        "auditor1",
        "Pass1234",
        RoleName.AUDIT_REVIEW_OFFICER,
    ),
    (
        "Demo Citizen One",
        "citizen1",
        "Pass1234",
        RoleName.CITIZEN,
    ),
    (
        "Demo Citizen Two",
        "citizen2",
        "Pass1234",
        RoleName.CITIZEN,
    ),
]


# -------------------------------------------------------------------
# Main Seed Function
# -------------------------------------------------------------------

def main() -> None:
    """Create demo police stations and user accounts if they do not exist."""

    # Verify that the database tables have been created.
    if not inspect(engine).has_table("users"):
        print(
            "Database tables do not exist yet.\n"
            "Please run 'alembic upgrade head' from the backend directory "
            "and try again."
        )
        sys.exit(1)

    with Session(engine) as session:

        # -----------------------------------------------------------
        # Seed Police Stations
        # -----------------------------------------------------------

        print("\nSeeding demo police stations...")

        for name, location in DEMO_STATIONS:

            existing_station = session.exec(
                select(PoliceStation).where(
                    PoliceStation.name == name
                )
            ).first()

            if existing_station:
                print(f"Skipped existing station: {name}")
                continue

            station = PoliceStation(
                name=name,
                location=location,
            )

            session.add(station)
            print(f"Created police station: {name}")

        # -----------------------------------------------------------
        # Seed Demo User Accounts
        # -----------------------------------------------------------

        print("\nSeeding demo user accounts...")

        for full_name, username, password, role in DEMO_USERS:

            existing_user = session.exec(
                select(User).where(
                    User.username == username
                )
            ).first()

            if existing_user:
                print(f"Skipped existing user: {username}")
                continue

            user = User(
                full_name=full_name,
                username=username,
                password_hash=hash_password(password),
                role=role,
            )

            session.add(user)

            print(
                f"Created user: {username:<12} "
                f"Role: {role.value}"
            )

        # -----------------------------------------------------------
        # Assign Demo Citizens to Saddar Police Station
        # -----------------------------------------------------------

        print("\nAssigning demo citizens to Saddar Police Station...")

        # Flush pending changes so newly created records are available.
        session.flush()

        station = session.exec(
            select(PoliceStation).where(
                PoliceStation.name == "Saddar Police Station"
            )
        ).one()

        for username in ("citizen1", "citizen2"):

            citizen = session.exec(
                select(User).where(
                    User.username == username
                )
            ).one()

            if not citizen.station_id:
                citizen.station_id = station.station_id
                session.add(citizen)

                print(f"Assigned {username} to {station.name}")

            else:
                print(
                    f"Skipped station assignment for {username}; "
                    "already assigned."
                )

        # -----------------------------------------------------------
        # Commit Database Changes
        # -----------------------------------------------------------

        session.commit()

        print("\nDemo database seeding completed successfully.")


# -------------------------------------------------------------------
# Script Entry Point
# -------------------------------------------------------------------

if __name__ == "__main__":
    main()

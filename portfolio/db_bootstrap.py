"""Ensure database tables exist and seed initial records cleanly (local & Vercel /tmp)."""

from django.core.management import call_command
from django.db import connection
from django.db.utils import OperationalError

from .models import Feedback, GameScore

_BOOTSTRAPPED = False


def ensure_db_ready():
    global _BOOTSTRAPPED
    if _BOOTSTRAPPED:
        return

    try:
        tables = connection.introspection.table_names()
        if "portfolio_feedback" not in tables or "portfolio_gamescore" not in tables:
            call_command("migrate", "--noinput", verbosity=0)
    except OperationalError:
        call_command("migrate", "--noinput", verbosity=0)

    if not Feedback.objects.exists():
        Feedback.objects.bulk_create(
            [
                Feedback(
                    name="Aarav Mehta",
                    role="Senior Tech Recruiter",
                    category="AI & Voice",
                    rating=5,
                    message=(
                        "Asking the AI twin directly via voice call about KeySpace and KGS "
                        "made screening effortless. Super crisp engineering showcase."
                    ),
                ),
                Feedback(
                    name="Riya Kulkarni",
                    role="Full-Stack Engineer",
                    category="Design & UI",
                    rating=5,
                    message=(
                        "Love the command-deck bento layout, interactive terminal, and how "
                        "real projects like Saalim Auth & AgroSense are front and center."
                    ),
                ),
                Feedback(
                    name="Karthik Rao",
                    role="Hackathon Mentor",
                    category="Projects",
                    rating=5,
                    message=(
                        "From ESP32 MQTT IoT dashboards to WebRTC LiveKit workspaces — rare to "
                        "see hardware + real-time web executed cleanly in one portfolio."
                    ),
                ),
            ]
        )

    if not GameScore.objects.exists():
        GameScore.objects.bulk_create(
            [
                GameScore(player_name="SALIM_DEV", score=2450, wave=6),
                GameScore(player_name="AEGIS_NODE", score=1820, wave=4),
                GameScore(player_name="KGS_PILOT", score=1390, wave=3),
            ]
        )

    _BOOTSTRAPPED = True

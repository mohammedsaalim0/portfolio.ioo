import json

from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_http_methods, require_POST

from .ai_engine import generate_ai_reply
from .data import CERTIFICATIONS, MEMORIES, PROFILE, PROJECTS, SKILL_GROUPS, STATS, TIMELINE
from .db_bootstrap import ensure_db_ready
from .models import Feedback, GameScore


@ensure_csrf_cookie
@require_GET
def home(request):
    ensure_db_ready()
    feedback_list = [f.to_dict() for f in Feedback.objects.all()[:20]]
    leaderboard = [s.to_dict() for s in GameScore.objects.all()[:10]]
    context = {
        "profile": PROFILE,
        "stats": STATS,
        "timeline": TIMELINE,
        "skill_groups": SKILL_GROUPS,
        "certifications": CERTIFICATIONS,
        "projects": PROJECTS,
        "memories": MEMORIES,
        "feedback_json": json.dumps(feedback_list),
        "leaderboard_json": json.dumps(leaderboard),
        "portfolio_json": json.dumps(
            {
                "profile": PROFILE,
                "stats": STATS,
                "timeline": TIMELINE,
                "skill_groups": SKILL_GROUPS,
                "certifications": CERTIFICATIONS,
                "projects": PROJECTS,
                "memories": MEMORIES,
            }
        ),
    }
    return render(request, "portfolio/index.html", context)


@require_POST
def api_chat(request):
    try:
        body = json.loads(request.body.decode("utf-8") or "{}")
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON body."}, status=400)

    message = str(body.get("message", "")).strip()
    if not message:
        return JsonResponse({"error": "Message cannot be empty."}, status=400)

    history = body.get("history", [])
    mode = "voice" if body.get("mode") == "voice" else "chat"
    result = generate_ai_reply(message=message, history=history, mode=mode)
    return JsonResponse(result)


@require_http_methods(["GET", "POST"])
def api_feedback(request):
    ensure_db_ready()
    if request.method == "GET":
        items = [f.to_dict() for f in Feedback.objects.all()[:30]]
        return JsonResponse({"items": items})

    try:
        body = json.loads(request.body.decode("utf-8") or "{}")
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON body."}, status=400)

    name = str(body.get("name", "")).strip()[:80]
    role = str(body.get("role", "Visitor")).strip()[:100] or "Visitor"
    category = str(body.get("category", "Overall")).strip()[:40] or "Overall"
    message = str(body.get("message", "")).strip()[:600]
    try:
        rating = int(body.get("rating", 5))
    except (TypeError, ValueError):
        rating = 5
    rating = max(1, min(5, rating))

    valid_categories = {c[0] for c in Feedback.CATEGORY_CHOICES}
    if category not in valid_categories:
        category = "Overall"

    if len(name) < 2 or len(message) < 4:
        return JsonResponse(
            {"error": "Please enter your name (2+ chars) and feedback (4+ chars)."},
            status=400,
        )

    fb = Feedback.objects.create(
        name=name,
        role=role,
        category=category,
        rating=rating,
        message=message,
    )
    return JsonResponse({"item": fb.to_dict()}, status=201)


@require_http_methods(["GET", "POST"])
def api_leaderboard(request):
    ensure_db_ready()
    if request.method == "GET":
        scores = [s.to_dict() for s in GameScore.objects.all()[:10]]
        return JsonResponse({"scores": scores})

    try:
        body = json.loads(request.body.decode("utf-8") or "{}")
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON body."}, status=400)

    player_name = str(body.get("player_name", "GUEST")).strip().upper()[:20] or "GUEST"
    try:
        score = max(0, min(999999, int(body.get("score", 0))))
        wave = max(1, min(99, int(body.get("wave", 1))))
    except (TypeError, ValueError):
        return JsonResponse({"error": "Invalid score payload."}, status=400)

    entry = GameScore.objects.create(player_name=player_name, score=score, wave=wave)
    scores = [s.to_dict() for s in GameScore.objects.all()[:10]]
    return JsonResponse({"entry": entry.to_dict(), "scores": scores}, status=201)


@require_GET
def health(request):
    return JsonResponse({"status": "ok", "service": "mohammed-salim-portfolio"})

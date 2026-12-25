from django.urls import path
from . import views

app_name = "portfolio"

urlpatterns = [
    path("", views.home, name="home"),
    path("api/chat/", views.api_chat, name="api_chat"),
    path("api/feedback/", views.api_feedback, name="api_feedback"),
    path("api/leaderboard/", views.api_leaderboard, name="api_leaderboard"),
    path("health/", views.health, name="health"),
]

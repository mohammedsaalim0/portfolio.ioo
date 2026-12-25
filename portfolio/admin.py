from django.contrib import admin
from .models import Feedback, GameScore


@admin.register(Feedback)
class FeedbackAdmin(admin.ModelAdmin):
    list_display = ("name", "role", "category", "rating", "created_at")
    list_filter = ("category", "rating")


@admin.register(GameScore)
class GameScoreAdmin(admin.ModelAdmin):
    list_display = ("player_name", "score", "wave", "created_at")

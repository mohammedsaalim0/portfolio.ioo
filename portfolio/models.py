from django.db import models


class Feedback(models.Model):
    CATEGORY_CHOICES = [
        ("Overall", "Overall"),
        ("Design & UI", "Design & UI"),
        ("Projects", "Projects"),
        ("AI & Voice", "AI & Voice"),
        ("Game & Terminal", "Game & Terminal"),
    ]

    name = models.CharField(max_length=80)
    role = models.CharField(max_length=100, blank=True, default="Visitor")
    category = models.CharField(max_length=40, choices=CATEGORY_CHOICES, default="Overall")
    rating = models.PositiveSmallIntegerField(default=5)
    message = models.TextField(max_length=600)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "role": self.role or "Visitor",
            "category": self.category,
            "rating": self.rating,
            "message": self.message,
            "created_at": self.created_at.strftime("%b %d, %Y · %I:%M %p"),
        }


class GameScore(models.Model):
    player_name = models.CharField(max_length=40)
    score = models.PositiveIntegerField(default=0)
    wave = models.PositiveSmallIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-score", "-wave", "-created_at"]

    def to_dict(self):
        return {
            "id": self.id,
            "player_name": self.player_name,
            "score": self.score,
            "wave": self.wave,
            "created_at": self.created_at.strftime("%b %d"),
        }

import json
from django.test import Client, TestCase


class PortfolioViewsTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_home_renders_all_core_sections(self):
        res = self.client.get("/")
        self.assertEqual(res.status_code, 200)
        html = res.content.decode("utf-8")
        for expected in [
            "Mohammed Saalim",
            "Sri Siddharth Institute of Technologies",
            "KPMG Global Services",
            "Besant Technologies",
            "Saalim Auth",
            "saalim-auth-jet.vercel.app",
            "LifeOS",
            "life-os-ic0hilrdq-mrs-220a.vercel.app",
            "AgroSense",
            "agrosense-io-seven.vercel.app",
            "KeySpace",
            "AEGIS",
            "aegis-system-beta.vercel.app",
            "CSE ENGINEER",
            "memory_01.jpg",
            "memory_27.jpg",
            "AEGIS Cyber Defender",
            "WEB AI VOICE CALL",
            "INTERACTIVE PORTRAIT",
            "hero-portrait-canvas",
            "salim-cutout.png",
            "scene3d.js",
            "Hi !! I am Mohammed Saalim",
            "Welcome to my portfolio",
        ]:
            self.assertIn(expected, html)

    def test_health_endpoint(self):
        res = self.client.get("/health/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["status"], "ok")

    def test_chat_endpoint_chat_and_voice_modes(self):
        res = self.client.post(
            "/api/chat/",
            data=json.dumps({"message": "Tell me about KeySpace and KGS", "mode": "chat"}),
            content_type="application/json",
        )
        self.assertEqual(res.status_code, 200)
        self.assertTrue(len(res.json().get("reply", "")) > 10)

        res_v = self.client.post(
            "/api/chat/",
            data=json.dumps({"message": "What are his hackathons?", "mode": "voice"}),
            content_type="application/json",
        )
        self.assertEqual(res_v.status_code, 200)
        self.assertIn("Technodia", res_v.json()["reply"])

        res_kgs = self.client.post(
            "/api/chat/",
            data=json.dumps({"message": "Tell me about KGS offer", "mode": "voice"}),
            content_type="application/json",
        )
        self.assertEqual(res_kgs.status_code, 200)
        self.assertIn("Besant Technologies", res_kgs.json()["reply"])

        res_college = self.client.post(
            "/api/chat/",
            data=json.dumps({"message": "Which college does he study in?", "mode": "chat"}),
            content_type="application/json",
        )
        self.assertEqual(res_college.status_code, 200)
        self.assertIn("Sri Siddharth Institute of Technologies", res_college.json()["reply"])

        res_agro = self.client.post(
            "/api/chat/",
            data=json.dumps({"message": "Tell me about AgroSense", "mode": "chat"}),
            content_type="application/json",
        )
        self.assertEqual(res_agro.status_code, 200)
        self.assertIn("ESP32", res_agro.json()["reply"])

    def test_feedback_create_and_list(self):
        res = self.client.post(
            "/api/feedback/",
            data=json.dumps(
                {
                    "name": "Test Recruiter",
                    "role": "Engineering Manager",
                    "category": "Projects",
                    "rating": 5,
                    "message": "Impressive Django + IoT + WebRTC portfolio.",
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(res.status_code, 201)
        list_res = self.client.get("/api/feedback/")
        self.assertEqual(list_res.status_code, 200)
        names = [item["name"] for item in list_res.json()["items"]]
        self.assertIn("Test Recruiter", names)

    def test_leaderboard_create_and_list(self):
        res = self.client.post(
            "/api/leaderboard/",
            data=json.dumps({"player_name": "TEST_PILOT", "score": 3200, "wave": 7}),
            content_type="application/json",
        )
        self.assertEqual(res.status_code, 201)
        scores = res.json()["scores"]
        self.assertEqual(scores[0]["player_name"], "TEST_PILOT")

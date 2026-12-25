"""Ollama Cloud AI assistant + comprehensive intent-scored portfolio QA fallback."""

import logging
import re
import requests
from django.conf import settings

from .data import CERTIFICATIONS, PROFILE, PROJECTS, SKILL_GROUPS, TIMELINE

logger = logging.getLogger(__name__)


def build_system_prompt(mode: str = "chat") -> str:
    project_lines = "\n".join(
        f"- {p['name']} ({p['subtitle']}): {p['description']} Live: {p['url']} | Stack: {', '.join(p['tech'])}"
        for p in PROJECTS
    )
    skill_lines = "\n".join(
        f"- {g['name']}: {', '.join(item['name'] for item in g['items'])}"
        for g in SKILL_GROUPS
    )
    timeline_lines = "\n".join(
        f"- [{t['period']}] {t['title']} — {t['detail']}" for t in TIMELINE
    )
    cert_lines = "\n".join(
        f"- {c['title']} ({c['issuer']})" for c in CERTIFICATIONS
    )

    style_rule = (
        "VOICE CALL MODE: Reply in 2 to 3 short, natural spoken sentences (under 55 words). "
        "Do not use markdown bullets, asterisks, emojis, or long raw URLs."
        if mode == "voice"
        else "CHAT MODE: Be crisp, helpful, friendly, and accurate. Use short bullets when listing projects or skills."
    )

    return f"""You are SAALIM.AI, the interactive AI portfolio twin and recruiter assistant for {PROFILE['name']}.
Only state facts verified below. Never invent companies, grades, or projects.

PROFILE:
- Name: {PROFILE['name']}
- College: {PROFILE['college']} ({PROFILE['year']})
- Phone / WhatsApp: {PROFILE['phone']}
- Email: {PROFILE['email']}
- GitHub: {PROFILE['links']['github']}
- LinkedIn: {PROFILE['links']['linkedin']}
- Instagram: {PROFILE['links']['instagram']}
- Resume: {PROFILE['links']['resume']}
- Certifications Portal: {PROFILE['links']['certifications']}

CAREER & ACHIEVEMENTS:
{timeline_lines}
- Hackathons: Won 2 hackathons (Technodia & Thinkathon) at college and participated in 5+ hackathons.

TECHNICAL SKILLS:
{skill_lines}

CERTIFICATIONS:
{cert_lines}

FEATURED PROJECTS:
{project_lines}

INSTRUCTIONS:
{style_rule}
"""


def _local_portfolio_reply(query: str, mode: str = "chat") -> str:
    q = (query or "").lower().strip()

    def has_any(words):
        return any(re.search(rf"\b{re.escape(w)}\b", q) if w.isalnum() else (w in q) for w in words)

    # 1. Specific Projects first
    if has_any(["saalim auth", "saalim-auth", "auth", "otp", "2fa", "authenticator", "aes", "encrypt"]):
        p = PROJECTS[0]
        return (
            f"Saalim Auth is an offline-first encrypted 2FA authenticator PWA. It protects OTP secrets on-device using AES-256-GCM encryption and supports QR scanning and encrypted backup and restore."
            if mode == "voice"
            else f"**{p['name']} — {p['subtitle']}**\n{p['description']}\n- **Stack:** {', '.join(p['tech'])}\n- **Live:** {p['url']}"
        )

    if has_any(["lifeos", "life os", "productivity", "diet", "exercise", "schedule"]):
        p = PROJECTS[1]
        return (
            "LifeOS is Salim's personal productivity tracker with dedicated modules for diet, exercise, and daily work schedules to help users stay consistent."
            if mode == "voice"
            else f"**{p['name']} — {p['subtitle']}**\n{p['description']}\n- **Stack:** {', '.join(p['tech'])}\n- **Live:** {p['url']}"
        )

    if has_any(["agrosense", "agro", "agriculture", "farm", "farmer", "crop", "irrigation", "soil"]):
        p = PROJECTS[2]
        return (
            "AgroSense is an IoT smart agriculture platform built with Python, Django, ESP32, and MQTT. It monitors soil moisture and environmental data in real time to automate irrigation and advise farmers on crops."
            if mode == "voice"
            else f"**{p['name']} — {p['subtitle']}**\n{p['description']}\n- **Stack:** {', '.join(p['tech'])}\n- **Live:** {p['url']}"
        )

    if has_any(["keyspace", "workspace", "collab", "collaborative", "webrtc", "livekit", "video call", "screen sharing"]):
        p = PROJECTS[3]
        return (
            "KeySpace is a real-time collaborative workspace powered by Django, WebRTC, LiveKit, and WebSockets. Teams join with keys or QR codes for live co-editing, instant chat, audio-video calls, screen sharing, and file storage."
            if mode == "voice"
            else f"**{p['name']} — {p['subtitle']}**\n{p['description']}\n- **Stack:** {', '.join(p['tech'])}\n- **Live:** {p['url']}"
        )

    if has_any(["aegis", "surveillance", "radar", "monitoring", "360"]):
        p = PROJECTS[4]
        return (
            "AEGIS is an intelligent surveillance and environmental monitoring platform built with Python, ESP32, and IoT sensors. It features 360-degree monitoring and an interactive real-time radar visualization dashboard."
            if mode == "voice"
            else f"**{p['name']} — {p['subtitle']}**\n{p['description']}\n- **Stack:** {', '.join(p['tech'])}\n- **Live:** {p['url']}"
        )

    # 2. Placements / KGS / Besant / Salary / Experience
    if has_any(["kpmg", "kgs", "besant", "placement", "placed", "package", "lpa", "salary", "ctc", "stipend", "intern", "internship", "job", "offer", "company", "experience"]):
        return (
            "Salim cracked his first internship placement at Besant Technologies in his third year, sixth semester. He then cleared a paid stipend internship along with a 7 LPA package, five plus two, at KPMG Global Services."
            if mode == "voice"
            else (
                "**Placements & Internships:**\n"
                "- **KPMG Global Services (KGS):** Cleared stipend internship + **7 LPA package (5 + 2 LPA)**\n"
                "- **Besant Technologies:** Cracked internship placement in **3rd year (6th semester)**"
            )
        )

    # 3. College / Education / Year
    if has_any(["college", "institute", "university", "ssit", "siddharth", "study", "studying", "education", "degree", "year", "semester", "sem", "student"]):
        return (
            "Mohammed Saalim is a final-year engineering student at Sri Siddharth Institute of Technologies, having completed three years of his engineering journey while securing offers from Besant Technologies and KPMG Global Services."
            if mode == "voice"
            else (
                "**Education:**\n"
                f"- **College:** {PROFILE['college']}\n"
                f"- **Status:** {PROFILE['year']}"
            )
        )

    # 4. Hackathons & Achievements
    if has_any(["hackathon", "hackathons", "technodia", "thinkathon", "win", "won", "winner", "award", "prize", "achievement", "competition"]):
        return (
            "Salim has won two college hackathons, Technodia and Thinkathon, at Sri Siddharth Institute of Technologies, and has participated in over five hackathons overall."
            if mode == "voice"
            else (
                "**Hackathons & Achievements:**\n"
                "- **2× Hackathon Winner:** **Technodia** & **Thinkathon** at SSIT\n"
                "- **Participation:** Competed in **5+ hackathons** across web, real-time, and IoT tracks"
            )
        )

    # 5. Certifications & Courses
    if has_any(["cert", "certificate", "certification", "certifications", "course", "courses", "nptel", "spiders", "c++", "cpp", "embedded"]):
        return (
            "Salim completed NPTEL certifications in Soft Skills and IoT Embedded Systems, along with a C++ programming course from Spiders Academy."
            if mode == "voice"
            else (
                "**Courses & Certifications:**\n"
                "- **NPTEL:** Soft Skills\n"
                "- **NPTEL:** IoT Embedded Systems\n"
                "- **Spiders Academy:** C++ Course\n"
                f"- **Certificates Portal:** {PROFILE['links']['certifications']}"
            )
        )

    # 6. Technical Skills
    if has_any(["skill", "skills", "tech", "stack", "technology", "technologies", "language", "languages", "framework", "django", "node", "nodejs", "javascript", "js", "html", "css", "mysql", "sql", "nosql", "python", "network", "networks", "operating system", "os", "iot", "esp32", "mqtt"]):
        return (
            "Salim works across HTML, CSS, JavaScript, Python with Django, Node.js, and C++, alongside MySQL, SQL, and NoSQL databases, Computer Networks, Operating Systems, WebRTC, and ESP32 IoT systems."
            if mode == "voice"
            else (
                "**Technical Skills:**\n"
                "- **Frontend:** HTML, CSS, JavaScript, PWA, WebRTC\n"
                "- **Backend:** Python, Django, Node.js, C++\n"
                "- **Databases & Core CS:** MySQL, SQL, NoSQL, Computer Networks, Operating Systems\n"
                "- **IoT & Security:** ESP32, MQTT, Sensors, LiveKit, WebSockets, AES-256-GCM"
            )
        )

    # 7. All Projects Overview
    if has_any(["project", "projects", "build", "built", "work", "portfolio", "app", "apps", "best"]):
        return (
            "Salim has five live deployed projects: Saalim Auth for encrypted 2FA, LifeOS for daily productivity, AgroSense for IoT smart farming, KeySpace for WebRTC real-time collaboration, and AEGIS for 360-degree IoT radar surveillance."
            if mode == "voice"
            else "\n".join(
                ["**Mohammed Saalim's 5 Live Projects:**"]
                + [f"- **{p['name']}** ({p['category']}): {p['subtitle']} — `{p['domain']}`" for p in PROJECTS]
            )
        )

    # 8. Contact / Resume / Social Links
    if has_any(["contact", "phone", "number", "call", "email", "mail", "gmail", "reach", "hire", "recruit", "resume", "cv", "linkedin", "github", "whatsapp", "instagram", "social"]):
        return (
            "You can reach Salim by email at mohammedsaalimismil@gmail.com or call and WhatsApp him on 7975685763. His resume, GitHub, and LinkedIn are also linked directly in the contact section."
            if mode == "voice"
            else (
                "**Contact & Links:**\n"
                f"- **Phone / WhatsApp:** `{PROFILE['phone']}`\n"
                f"- **Email:** `{PROFILE['email']}`\n"
                f"- **Resume:** {PROFILE['links']['resume']}\n"
                f"- **Certifications:** {PROFILE['links']['certifications']}\n"
                f"- **GitHub:** {PROFILE['links']['github']}\n"
                f"- **LinkedIn:** {PROFILE['links']['linkedin']}"
            )
        )

    # 9. Memories / Goa / Personal / Robot / Game
    if has_any(["memory", "memories", "photo", "photos", "goa", "trip", "gallery", "robot", "3d", "game", "terminal"]):
        return (
            "This portfolio features a finger-tracking 3D robot companion, the AEGIS Cyber Defender arcade game, an interactive developer terminal, and 27 curated Goa and college trip photos in the Memories gallery."
            if mode == "voice"
            else (
                "**Interactive Features & Memories:**\n"
                "- **3D Companion:** Interactive Three.js robot reacting to finger & cursor movement\n"
                "- **Game & Terminal:** Built-in AEGIS Cyber Defender game + `SALIM.OS` shell\n"
                "- **Memories Gallery:** 27 photos from Goa & college adventures with category filters"
            )
        )

    # 10. Direct Greetings
    if re.search(r"\b(hello|hi|hey|good morning|good evening|good afternoon)\b", q) or has_any(["who are you", "introduce"]):
        return (
            "Hey! I am Salim's AI assistant. I can answer questions about his 7 LPA KPMG Global Services offer, Besant Technologies internship, Technodia and Thinkathon wins, tech stack, or his five live projects. What would you like to know?"
            if mode == "voice"
            else (
                "Hey! I'm **SAALIM.AI**, Mohammed Saalim's portfolio assistant.\n"
                "Ask me specifically about his **KGS 7 LPA offer**, **Besant Technologies** internship, **SSIT** journey, **Technodia & Thinkathon** wins, **skills**, **certifications**, or any of his **5 live projects**!"
            )
        )

    # 11. Smart contextual fallback (never repeats canned bio identically)
    return (
        f"I heard you ask about {query.strip()[:60]}. Try asking me specifically about his 7 LPA KGS offer, his college at SSIT, his Django and IoT skills, his hackathon wins, or projects like KeySpace, AgroSense, and AEGIS."
        if mode == "voice"
        else (
            f"I can help with specifics on **{query.strip()[:60]}** — try asking about:\n"
            "- **Placements:** KPMG Global Services (7 LPA) or Besant Technologies\n"
            "- **Projects:** Saalim Auth, LifeOS, AgroSense, KeySpace, or AEGIS\n"
            "- **Skills & Certs:** Django, Node.js, C++, MySQL/NoSQL, NPTEL, or hackathons\n"
            "- **Contact:** Phone, email, LinkedIn, GitHub, or resume"
        )
    )


def generate_ai_reply(message: str, history: list | None = None, mode: str = "chat") -> dict:
    """Query Ollama Cloud API first; gracefully fall back to verified local portfolio engine."""
    api_key = getattr(settings, "OLLAMA_API_KEY", "").strip()
    api_url = getattr(settings, "OLLAMA_API_URL", "https://ollama.com/api/chat").strip()
    primary_model = getattr(settings, "OLLAMA_MODEL", "gemma4:31b").strip()

    clean_history = []
    if isinstance(history, list):
        for item in history[-6:]:
            if isinstance(item, dict) and item.get("role") in ("user", "assistant") and item.get("content"):
                clean_history.append({"role": item["role"], "content": str(item["content"])[:800]})

    messages = [{"role": "system", "content": build_system_prompt(mode=mode)}]
    messages.extend(clean_history)
    messages.append({"role": "user", "content": str(message)[:1000]})

    ollama_note = None
    if api_key:
        for model_name in (primary_model, "glm-5.3-flash"):
            try:
                resp = requests.post(
                    api_url,
                    headers={
                        "Authorization": f"Bearer {api_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": model_name,
                        "messages": messages,
                        "stream": False,
                    },
                    timeout=12,
                )
                if resp.status_code == 200:
                    payload = resp.json()
                    content = (
                        payload.get("message", {}).get("content")
                        or (payload.get("choices", [{}])[0].get("message", {}).get("content") if payload.get("choices") else "")
                    )
                    if content and content.strip():
                        return {
                            "reply": content.strip(),
                            "engine": f"ollama:{model_name}",
                            "status": "live",
                        }
                elif resp.status_code == 402:
                    ollama_note = "ollama_credits_required"
                    break
                else:
                    ollama_note = f"ollama_http_{resp.status_code}"
            except requests.RequestException as exc:
                logger.warning("Ollama API request error: %s", exc)
                ollama_note = "ollama_unreachable"
                break

    return {
        "reply": _local_portfolio_reply(message, mode=mode),
        "engine": "salim-neural-fallback",
        "status": ollama_note or "fallback",
    }

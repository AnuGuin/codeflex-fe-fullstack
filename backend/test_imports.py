"""Test script to verify all imports work correctly"""
import os
import sys

# Add paths
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "cc_editorial"))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "codeforces"))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "Chatbot_Backend"))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "profile_linker"))

print("Testing imports...")

try:
    from cc_editorial import fetch_discuss_explanations
    print("✓ cc_editorial.fetch_discuss_explanations")
except Exception as e:
    print(f"✗ cc_editorial.fetch_discuss_explanations: {e}")

try:
    from hint_generator import generate_hints
    print("✓ hint_generator.generate_hints")
except Exception as e:
    print(f"✗ hint_generator.generate_hints: {e}")

try:
    import cc_editorial as cce
    print("✓ cc_editorial as cce")
except Exception as e:
    print(f"✗ cc_editorial as cce: {e}")

try:
    import cf_editorial as cfe
    print("✓ cf_editorial as cfe")
except Exception as e:
    print(f"✗ cf_editorial as cfe: {e}")

try:
    from chatbot_core import chat_with_bot
    print("✓ chatbot_core.chat_with_bot")
except Exception as e:
    print(f"✗ chatbot_core.chat_with_bot: {e}")

try:
    from utils.progress_manager import get_progress_history
    print("✓ utils.progress_manager.get_progress_history")
except Exception as e:
    print(f"✗ utils.progress_manager.get_progress_history: {e}")

try:
    from utils.codechef_scraper import fetch_codechef_profile
    print("✓ utils.codechef_scraper.fetch_codechef_profile")
except Exception as e:
    print(f"✗ utils.codechef_scraper.fetch_codechef_profile: {e}")

try:
    from utils.codeforces_api import fetch_codeforces_profile
    print("✓ utils.codeforces_api.fetch_codeforces_profile")
except Exception as e:
    print(f"✗ utils.codeforces_api.fetch_codeforces_profile: {e}")

try:
    import google.generativeai as genai
    print("✓ google.generativeai")
    print(f"  - configure method exists: {hasattr(genai, 'configure')}")
    print(f"  - GenerativeModel exists: {hasattr(genai, 'GenerativeModel')}")
except Exception as e:
    print(f"✗ google.generativeai: {e}")

print("\nAll import tests completed!")

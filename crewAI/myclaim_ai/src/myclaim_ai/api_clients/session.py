import os

import requests

# The backend only answers logged-in admins. It starts this agent with a
# short-lived token of the person who asked the question.
session = requests.Session()
_token = os.getenv("MYCLAIM_API_TOKEN")
if _token:
    session.headers["Authorization"] = f"Bearer {_token}"

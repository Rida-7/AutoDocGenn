# backend/app/services/trello_service.py
import os, requests
from fastapi.responses import RedirectResponse
from app.models.user_token_model import save_user_token, get_user_token
from dotenv import load_dotenv
load_dotenv()
TRELLO_API_KEY = os.getenv("TRELLO_API_KEY")
print(TRELLO_API_KEY)
CALLBACK_URL = os.getenv("TRELLO_CALLBACK_URL", "http://localhost:8000/trello/callback")

def connect_to_trello():
    url = (
        "https://trello.com/1/authorize?"
        f"expiration=30days&name=PMDocGen&scope=read,write&response_type=token&"
        f"key={TRELLO_API_KEY}&return_url={CALLBACK_URL}"
    )
    return RedirectResponse(url)

def save_token(user_id: str, token: str):
    save_user_token(user_id, token)
    return {"status": "success", "message": "Token saved"}

def get_user_boards(user_id: str):
    token = get_user_token(user_id)
    if not token:
        return {"status": "error", "message": "No Trello token found"}

    url = "https://api.trello.com/1/members/me/boards"
    params = {"key": TRELLO_API_KEY, "token": token, "fields": "name,id"}
    res = requests.get(url, params=params)
    if res.status_code != 200:
        return {"status": "error", "message": "Failed to fetch boards"}
    return {"status": "success", "boards": res.json()}

def get_board_name(user_id: str, board_id: str) -> str:
    """
    Fetch the Trello board name (project title) for a given board ID.
    """
    token = get_user_token(user_id)
    if not token:
        return "Untitled Project"

    url = f"https://api.trello.com/1/boards/{board_id}"
    params = {
        "key": TRELLO_API_KEY,
        "token": token,
        "fields": "name"  # only fetch the name
    }
    res = requests.get(url, params=params)
    if res.status_code == 200:
        data = res.json()
        return data.get("name", "Untitled Project")
    else:
        return "Untitled Project"


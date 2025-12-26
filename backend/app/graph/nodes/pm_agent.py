# backend/app/graph/nodes/pm_agent.py
import requests

async def fetch_pm_data_node(state):
    trello_key = state.get("user_trello_key")
    trello_token = state.get("user_trello_token")
    project_id = state.get("project_id")

    if not trello_key or not trello_token:
        raise ValueError("Trello credentials missing!")

    url = f"https://api.trello.com/1/boards/{project_id}/cards"
    params = {"key": trello_key, "token": trello_token}
    res = requests.get(url, params=params)

    if res.status_code != 200:
        raise ValueError(f"Trello API Error {res.status_code}: {res.text}")

    cards = res.json()
    state["pm_data"] = {"cards": cards}
    return state

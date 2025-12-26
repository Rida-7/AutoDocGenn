from pymongo import MongoClient
from pydantic import BaseModel
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
client = MongoClient(MONGO_URI)

# Specify your DB name here explicitly
db = client["Doc_Gen"]  
tokens_collection = db["tokens"]

class UserToken(BaseModel):
    user_id: str
    trello_token: str

def save_user_token(user_id: str, token: str):
    tokens_collection.update_one(
        {"user_id": user_id}, {"$set": {"trello_token": token}}, upsert=True
    )

def get_user_token(user_id: str):
    record = tokens_collection.find_one({"user_id": user_id})
    return record["trello_token"] if record else None

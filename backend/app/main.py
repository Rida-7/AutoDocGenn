# app/main.py
import os
from fastapi import FastAPI, Request
from fastapi import HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from dotenv import load_dotenv
import motor.motor_asyncio
import uvicorn

# Load environment variables
load_dotenv()

# Environment variables
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "Doc_Gen")
PORT = int(os.getenv("PORT", 4000))

# Import routers
from app.routes import auth as auth_router
from app.routes import user as user_router
from app.routes import templates as templates

# Import Trello and workflow services
from app.services.trello_service import connect_to_trello, save_token, get_user_boards
from app.services.workflow_service import execute_workflow
from app.routes import generated_docs as generated_docs_router

# Initialize FastAPI app
app = FastAPI()

# ✅ Updated CORS setup
# Allow both frontend ports (5173 & 5174) and optionally any other for local dev
origins = [
    FRONTEND_URL,
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,  # add * temporarily if you want to allow all
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection on startup
@app.on_event("startup")
async def startup_db_client():
    client = motor.motor_asyncio.AsyncIOMotorClient(MONGODB_URI)
    app.state.mongo_client = client
    app.state.db = client[DB_NAME]
    print("✅ Connected to MongoDB (async)")

# Close DB connection on shutdown
@app.on_event("shutdown")
async def shutdown_db_client():
    client = getattr(app.state, "mongo_client", None)
    if client:
        client.close()
        print("🛑 MongoDB connection closed")

# Include routes (preserve original paths for frontend compatibility)
app.include_router(auth_router.router, prefix="/auth")
app.include_router(user_router.router, prefix="/api")
app.include_router(templates.router, prefix="/templates", tags=["Templates"])
app.include_router(generated_docs_router.router, prefix="/generated_docs", tags=["GeneratedDocs"])


# ----- Trello Routes -----
@app.get("/trello/connect")
def trello_connect():
    return connect_to_trello()

@app.get("/trello/callback")
def trello_callback():
    """
    Trello redirects here after authorization.
    Just redirect to React frontend.
    """
    return RedirectResponse(f"{FRONTEND_URL}/boards")  # your React route

@app.post("/trello/save_token")
async def trello_save_token(request: Request):
    data = await request.json()
    user_id = data.get("user_id")
    token = data.get("token")
    return save_token(user_id, token)

@app.get("/trello/boards")
def trello_boards(user_id: str):
    return get_user_boards(user_id)

# ----- Workflow Route -----
@app.post("/workflow/run")
async def run_workflow(request: Request):
    data = await request.json()
    user_id = data.get("user_id")
    project_id = data.get("project_id")

    if not user_id or not project_id:
        return {"status": "error", "message": "user_id and project_id are required"}

    # Pass the async DB client to workflow
    return await execute_workflow(user_id, project_id, data, db=app.state.db)


@app.get("/workflow/generated")
async def get_generated_doc(user_id: str, project_id: str, template_name: str):
    """
    Fetch the generated document for a specific user, project, and template.
    """
    db = app.state.db
    collection = db["generated_docs"]

    doc = await collection.find_one({
        "user_id": user_id,
        "project_id": project_id,
        "template_name": template_name
    })

    if not doc:
        raise HTTPException(status_code=404, detail="Generated document not found")

    return {
        "status": "success",
        "template_name": template_name,
        "generated_docs": doc.get("generated_docs", "")
    }

# Run app
if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=PORT, reload=True)

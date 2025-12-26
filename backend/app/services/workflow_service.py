# backend/app/services/workflow_service.py
from app.graph.document_graph import workflow, WorkflowState
from app.models.user_token_model import get_user_token
from pymongo import MongoClient
import os
import re
from dotenv import load_dotenv
from app.services.trello_service import get_board_name
from app.services.cleaner import clean_generated_doc

load_dotenv()
MONGO_URI = os.getenv("MONGO_URI")
client = MongoClient(MONGO_URI)
db = client["Doc_Gen"]
docs_collection = db["generated_docs"]

async def execute_workflow(user_id: str, project_id: str, data: dict = None, db=None):
    token = get_user_token(user_id)
    if not token:
        return {"status": "error", "message": "User not connected to Trello"}

    pdf_headings = data.get("pdf_headings", []) if data else []
    selected_headings = data.get("selected_headings", []) if data else []
    template_name = str(data.get("template", "")).strip()
    board_name = get_board_name(user_id, project_id)

    if not template_name:
        return {"status": "error", "message": "Missing template name"}

    # Run the AI workflow
    input_state = WorkflowState(
        project_id=project_id,
        project_name=board_name,
        user_trello_key=os.getenv("TRELLO_API_KEY"),
        user_trello_token=token,
        pm_data={},
        uploaded_pdf_bytes=b"",
        pdf_headings=pdf_headings,
        selected_headings=selected_headings,
        generated_docs=""
    )

    result = await workflow.ainvoke(input_state)
    raw_doc = result.get("generated_docs", "")
    formatted_doc = clean_generated_doc(str(raw_doc), board_name)

    if db is not None:
        docs_collection = db["generated_docs"]

    # Fetch existing doc for same template
    existing_entry = await docs_collection.find_one({
        "user_id": user_id,
        "project_id": project_id,
        "template_name": template_name
    })

    if existing_entry and "generated_docs" in existing_entry:
        existing_doc = existing_entry["generated_docs"] or ""
        existing_headings = set(re.findall(r'##\s*(.+)', existing_doc, flags=re.IGNORECASE))

        # Extract new heading sections from the new generated doc
        new_sections = re.findall(r'(##\s*.+?)(?=\n##|\Z)', formatted_doc, flags=re.DOTALL)

        content_to_add = ""
        added_headings = []
        for section in new_sections:
            # Extract heading title from section
            heading_match = re.match(r'##\s*(.+)', section)
            if heading_match:
                heading_title = heading_match.group(1).strip()
                if heading_title not in existing_headings:
                    content_to_add += "\n\n" + section.strip()
                    added_headings.append(heading_title)

        if added_headings:
            formatted_doc = existing_doc.strip() + "\n\n---\n" + content_to_add.strip()
            print(f"🪄 Added new headings to existing {template_name}: {', '.join(added_headings)}")
        else:
            formatted_doc = existing_doc
            print(f"⚠️ No new headings found; kept existing {template_name} unchanged.")
    else:
        print(f"🆕 Created new document entry for {template_name}")

    # Save to database
    docs_collection.update_one(
        {"user_id": user_id, "project_id": project_id, "template_name": template_name},
        {"$set": {
            "user_id": user_id,
            "project_id": project_id,
            "template_name": template_name,
            "generated_docs": formatted_doc
        }},
        upsert=True
    )

    print(f"✅ Saved document for {user_id}/{project_id} ({template_name})")

    # Always return the same template that was requested, no mix-ups
    return {
        "status": "success",
        "generated_docs": formatted_doc,
        "template_name": template_name
    }

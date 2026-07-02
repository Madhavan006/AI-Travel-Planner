from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.chat_history import ChatHistory
from app.schemas.chat import ChatHistoryList, ChatHistoryResponse, ChatRequest, ChatResponse
from app.services.ai_service import generate_chat_response

router = APIRouter(prefix="/api/chat", tags=["Chat"])


@router.post("/message", response_model=ChatResponse)
async def send_message(
    data: ChatRequest,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_id = UUID(token_data.user_id)
    try:
        response_text = generate_chat_response(data.message, data.context)
    except Exception as e:
        raise HTTPException(
            status_code=502, detail=f"AI service error: {str(e)}"
        )

    chat = ChatHistory(
        user_id=user_id,
        message=data.message,
        response=response_text,
        context=data.context,
    )
    db.add(chat)
    await db.flush()

    return ChatResponse(
        response=response_text,
        context=data.context,
    )


@router.get("/history", response_model=ChatHistoryList)
async def get_chat_history(
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    limit: int = 50,
    offset: int = 0,
):
    user_id = UUID(token_data.user_id)
    result = await db.execute(
        select(ChatHistory)
        .where(ChatHistory.user_id == user_id)
        .order_by(ChatHistory.created_at.desc())
        .offset(offset)
        .limit(limit)
    )
    history = result.scalars().all()
    return ChatHistoryList(
        history=[ChatHistoryResponse.model_validate(h) for h in history],
        total=len(history),
    )


@router.delete("/history", status_code=204)
async def clear_chat_history(
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_id = UUID(token_data.user_id)
    await db.execute(
        delete(ChatHistory).where(ChatHistory.user_id == user_id)
    )
    await db.flush()
    return None

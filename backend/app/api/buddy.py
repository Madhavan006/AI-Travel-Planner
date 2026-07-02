from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, or_, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.buddy_match import BuddyMatch
from app.models.trip import Trip
from app.models.user import User
from app.schemas.buddy import (
    BuddyFindRequest,
    BuddyMatchList,
    BuddyMatchResponse,
    BuddyRequest,
    BuddyRespondRequest,
)
from app.services.buddy_service import calculate_match_score

router = APIRouter(prefix="/api/buddies", tags=["Buddies"])


@router.get("/match", response_model=list[BuddyMatchResponse])
async def find_matching_buddies(
    destination: str = None,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_id = UUID(token_data.user_id)

    user_trips_result = await db.execute(
        select(Trip).where(Trip.user_id == user_id)
    )
    user_trips = user_trips_result.scalars().all()

    if not user_trips and not destination:
        return []

    if destination:
        target_dest = destination
    else:
        target_dest = user_trips[0].destination if user_trips else ""

    other_users_result = await db.execute(
        select(Trip)
        .where(
            Trip.destination.ilike(f"%{target_dest}%"),
            Trip.user_id != user_id,
        )
        .distinct(Trip.user_id)
    )
    matching_trips = other_users_result.scalars().all()

    matches = []
    for trip in matching_trips:
        other_user_result = await db.execute(
            select(User).where(User.id == trip.user_id)
        )
        other_user = other_user_result.scalar_one_or_none()
        if not other_user:
            continue

        existing_match = await db.execute(
            select(BuddyMatch).where(
                or_(
                    and_(
                        BuddyMatch.user_id == user_id,
                        BuddyMatch.matched_user_id == trip.user_id,
                    ),
                    and_(
                        BuddyMatch.user_id == trip.user_id,
                        BuddyMatch.matched_user_id == user_id,
                    ),
                )
            )
        )
        if existing_match.scalar_one_or_none():
            continue

        user_interests = []
        for ut in user_trips:
            if ut.interests:
                user_interests.extend(ut.interests)

        score = calculate_match_score(
            user_interests=user_interests or None,
            other_interests=trip.interests,
            user_destination=target_dest,
            other_destination=trip.destination,
            user_start=user_trips[0].start_date if user_trips else None,
            other_start=trip.start_date,
            user_end=user_trips[0].end_date if user_trips else None,
            other_end=trip.end_date,
            user_travel_style=user_trips[0].travel_style if user_trips else None,
            other_travel_style=trip.travel_style,
        )

        matches.append(
            BuddyMatchResponse(
                id=UUID(int=0),
                user_id=user_id,
                matched_user_id=trip.user_id,
                match_score=score,
                status="pending",
                matched_user_name=other_user.name,
                matched_user_avatar=other_user.avatar_url,
                matched_user_email=other_user.email,
            )
        )

    matches.sort(key=lambda m: m.match_score or 0, reverse=True)
    return matches[:20]


@router.post("/request", response_model=BuddyMatchResponse, status_code=201)
async def send_buddy_request(
    data: BuddyRequest,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_id = UUID(token_data.user_id)

    if user_id == data.matched_user_id:
        raise HTTPException(status_code=400, detail="Cannot send buddy request to yourself")

    existing = await db.execute(
        select(BuddyMatch).where(
            or_(
                and_(
                    BuddyMatch.user_id == user_id,
                    BuddyMatch.matched_user_id == data.matched_user_id,
                ),
                and_(
                    BuddyMatch.user_id == data.matched_user_id,
                    BuddyMatch.matched_user_id == user_id,
                ),
            )
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Buddy request already exists")

    match = BuddyMatch(
        user_id=user_id,
        matched_user_id=data.matched_user_id,
        trip_id=data.trip_id,
        status="pending",
    )
    db.add(match)
    await db.flush()

    return BuddyMatchResponse(
        id=match.id,
        user_id=match.user_id,
        matched_user_id=match.matched_user_id,
        trip_id=match.trip_id,
        status=match.status,
        match_score=match.match_score,
        created_at=match.created_at,
    )


@router.put("/{match_id}/respond", response_model=BuddyMatchResponse)
async def respond_to_request(
    match_id: UUID,
    data: BuddyRespondRequest,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if data.status not in ("accepted", "rejected"):
        raise HTTPException(status_code=400, detail="Status must be 'accepted' or 'rejected'")

    result = await db.execute(
        select(BuddyMatch).where(
            BuddyMatch.id == match_id,
            BuddyMatch.matched_user_id == UUID(token_data.user_id),
        )
    )
    match = result.scalar_one_or_none()
    if not match:
        raise HTTPException(status_code=404, detail="Buddy request not found")

    match.status = data.status
    await db.flush()
    return BuddyMatchResponse.model_validate(match)


@router.get("/matches", response_model=BuddyMatchList)
async def get_my_matches(
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_id = UUID(token_data.user_id)
    result = await db.execute(
        select(BuddyMatch).where(
            or_(
                BuddyMatch.user_id == user_id,
                BuddyMatch.matched_user_id == user_id,
            )
        ).order_by(BuddyMatch.created_at.desc())
    )
    matches = result.scalars().all()

    response_matches = []
    pending_count = 0
    for m in matches:
        other_id = m.matched_user_id if m.user_id == user_id else m.user_id
        other_result = await db.execute(select(User).where(User.id == other_id))
        other_user = other_result.scalar_one_or_none()

        if m.status == "pending" and m.matched_user_id == user_id:
            pending_count += 1

        response_matches.append(
            BuddyMatchResponse(
                id=m.id,
                user_id=m.user_id,
                matched_user_id=m.matched_user_id,
                trip_id=m.trip_id,
                status=m.status,
                match_score=m.match_score,
                created_at=m.created_at,
                matched_user_name=other_user.name if other_user else None,
                matched_user_avatar=other_user.avatar_url if other_user else None,
                matched_user_email=other_user.email if other_user else None,
            )
        )

    return BuddyMatchList(
        matches=response_matches,
        pending_count=pending_count,
        total=len(response_matches),
    )

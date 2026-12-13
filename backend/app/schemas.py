from datetime import date, datetime
from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)


class UserOut(BaseModel):
    id: str
    email: str
    is_admin: bool
    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class RetailerOut(BaseModel):
    id: str
    name: str
    slug: str
    description: str | None
    website: str | None
    class Config:
        from_attributes = True


class BranchOut(BaseModel):
    id: str
    name: str
    address: str
    latitude: float | None
    longitude: float | None
    class Config:
        from_attributes = True


class BrochureOut(BaseModel):
    id: str
    retailer_id: str
    title: str
    source_url: str | None
    valid_from: date | None
    valid_until: date | None
    status: str
    created_at: datetime
    class Config:
        from_attributes = True


class OfferOut(BaseModel):
    id: str
    retailer_id: str
    product_name_original: str
    product_name_normalized: str | None
    brand: str | None
    category: str | None
    quantity: float | None
    unit: str | None
    regular_price: float | None
    promotional_price: float
    discount_percentage: float | None
    currency: str
    valid_from: date | None
    valid_until: date | None
    confidence_score: float
    approval_status: str
    is_demo: bool
    class Config:
        from_attributes = True


class OfferUpdate(BaseModel):
    product_name_original: str | None = None
    product_name_normalized: str | None = None
    brand: str | None = None
    category: str | None = None
    quantity: float | None = None
    unit: str | None = None
    regular_price: float | None = None
    promotional_price: float | None = None
    discount_percentage: float | None = None
    valid_from: date | None = None
    valid_until: date | None = None
    approval_status: str | None = None


class ChatMessage(BaseModel):
    message: str


class ChatReply(BaseModel):
    reply: str
    offers: list[OfferOut] = []


class BasketItem(BaseModel):
    product_name: str
    quantity: float = 1
    unit: str | None = None


class BasketRequest(BaseModel):
    budget: float | None = None
    items: list[BasketItem]

from datetime import datetime, timedelta, timezone
from math import radians, sin, cos, asin, sqrt
from sqlalchemy import Boolean, ForeignKey
from pathlib import Path
from typing import Optional
from google import genai
from dotenv import load_dotenv
load_dotenv()
import hashlib, os, secrets, uuid
from rapidfuzz import fuzz
import httpx
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import jwt, JWTError
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import create_engine, Column, Integer, String, Text, Float, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from sqlalchemy import UniqueConstraint, Index, func
from sqlalchemy.exc import IntegrityError
from fastapi.staticfiles import StaticFiles

APP_ENV = os.getenv("APP_ENV", "development")
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./janseva.db")
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg://", 1)
elif DATABASE_URL.startswith("postgresql://") and "+psycopg" not in DATABASE_URL:
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg://", 1)
if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}
else:
    connect_args = {"sslmode": "require"}
engine = create_engine(DATABASE_URL, connect_args=connect_args, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base()
pwd = CryptContext(schemes=["bcrypt_sha256", "bcrypt"], deprecated="auto")
JWT_SECRET = os.getenv("JWT_SECRET", "dev-only-change-me")
if APP_ENV == "production" and (JWT_SECRET == "dev-only-change-me" or len(JWT_SECRET) < 32):
    raise RuntimeError("Set a unique JWT_SECRET of at least 32 characters in production.")
JWT_ALG = "HS256"
OTP_STORE = {}
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", "uploads")); UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# Supabase Storage configuration. Keep the secret key only in Render environment variables.
SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
SUPABASE_SECRET_KEY = os.getenv("SUPABASE_SECRET_KEY", "")
SUPABASE_BUCKET = os.getenv("SUPABASE_BUCKET", "complaint-evidence")

def supabase_storage_headers():
    if not SUPABASE_URL or not SUPABASE_SECRET_KEY:
        raise HTTPException(
            status_code=503,
            detail="Complaint photo storage is not configured on the server."
        )
    return {
        "apikey": SUPABASE_SECRET_KEY,
        "Authorization": f"Bearer {SUPABASE_SECRET_KEY}",
    }

def supabase_storage_error(response):
    # Do not include credentials or request headers in logs/responses.
    try:
        detail = response.json().get("message") or response.json().get("error")
    except Exception:
        detail = None
    return str(detail or f"Storage service returned HTTP {response.status_code}")

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    name = Column(String(120), nullable=False)
    phone = Column(String(20), unique=True, index=True, nullable=False)
    email = Column(String(255), nullable=True)
    gender = Column(String(30), nullable=True)
    pin_hash = Column(String(255), nullable=True)
    password_hash = Column(String(255), nullable=False)
    preferred_language = Column(String(8), default="en")
    phone_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class Complaint(Base):
    __tablename__ = "complaints"
    id = Column(Integer, primary_key=True)
    reference = Column(String(24), unique=True, index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    title = Column(String(180), nullable=False)
    description = Column(Text, nullable=False)
    department = Column(String(100), nullable=False)
    category = Column(String(100), default="General")
    status = Column(String(40), default="Submitted")
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    address = Column(String(500), nullable=True)
    media_path = Column(String(500), nullable=True)
    is_duplicate = Column(Boolean, nullable=False, default=False)
    duplicate_of = Column(Integer, ForeignKey("complaints.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class ComplaintSupport(Base):
    __tablename__ = "complaint_supports"
    id = Column(Integer, primary_key=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    __table_args__ = (UniqueConstraint("complaint_id", "user_id", name="uq_complaint_support_user"),)

class ComplaintEvent(Base):
    __tablename__ = "complaint_events"
    id = Column(Integer, primary_key=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=False, index=True)
    event = Column(String(100), nullable=False)
    status = Column(String(40), nullable=True)
    remarks = Column(Text, nullable=True)
    actor_role = Column(String(40), default="system")
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

class CitizenNotification(Base):
    __tablename__ = "citizen_notifications"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=True, index=True)
    title = Column(String(160), nullable=False)
    message = Column(Text, nullable=False)
    kind = Column(String(40), default="info")
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

class OTPChallenge(Base):
    __tablename__ = "otp_challenges"
    phone = Column(String(20), primary_key=True)
    code_hash = Column(String(64), nullable=False)
    expires_at = Column(DateTime, nullable=False)
    verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class ComplaintFeedback(Base):
    __tablename__ = "complaint_feedback"
    id = Column(Integer, primary_key=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    rating = Column(Integer, nullable=False)
    feedback = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    __table_args__ = (UniqueConstraint("complaint_id", "user_id", name="uq_complaint_feedback_user"),)

Base.metadata.create_all(bind=engine)
# Add a database-level duplicate-support guard without deleting or rewriting any existing rows.
from sqlalchemy import text
with engine.begin() as conn:
    duplicate_groups = conn.execute(text("SELECT COUNT(*) FROM (SELECT complaint_id, user_id FROM complaint_supports GROUP BY complaint_id, user_id HAVING COUNT(*) > 1) AS duplicates")).scalar() or 0
    if duplicate_groups == 0:
        conn.execute(text("CREATE UNIQUE INDEX IF NOT EXISTS uq_complaint_support_user_idx ON complaint_supports (complaint_id, user_id)"))
    else:
        print("[JANSEVA MIGRATION WARNING] Existing duplicate support rows detected; unique index skipped to preserve data. Review duplicates before enabling the database constraint.")
# Safe additive SQLite migration for existing citizen databases.
if DATABASE_URL.startswith("sqlite"):
    from sqlalchemy import inspect, text
    existing_columns = {c["name"] for c in inspect(engine).get_columns("users")}
    with engine.begin() as conn:
        if "gender" not in existing_columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN gender VARCHAR(30)"))
        if "pin_hash" not in existing_columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN pin_hash VARCHAR(255)"))

app = FastAPI(title="JanSeva AI Citizen API", version="2.0.0")


cors_origins = [
    x.strip()
    for x in os.getenv(
        "CORS_ORIGINS",
        "https://main.d1k6s7nu6au0lt.amplifyapp.com,https://localhost:5173",
    ).split(",")
    if x.strip()
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

bearer = HTTPBearer(auto_error=False)
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=10, max_length=20)
    password: str = Field(min_length=8, max_length=128)
    email: Optional[EmailStr] = None
    language: str = "en"
    captcha_token: Optional[str] = None

class OTPIn(BaseModel):
    phone: str
    otp: str
class ResendOTPIn(BaseModel):
    phone: str

class LoginIn(BaseModel):
    phone: str
    password: str
    captcha_token: Optional[str] = None

class ComplaintIn(BaseModel):
    title: str = Field(min_length=4, max_length=180)
    description: str = Field(min_length=10, max_length=5000)
    department: str
    category: str = "General"
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    address: Optional[str] = None


class AIIn(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    language: str = "en"
    history: list[dict] = Field(default_factory=list)


class LanguageIn(BaseModel):
    language: str


class ProfileUpdateIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: Optional[EmailStr] = None
    gender: Optional[str] = Field(default=None, max_length=30)
    phone: Optional[str] = Field(default=None, min_length=8, max_length=20)

class PasswordChangeIn(BaseModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)

class ForgotPasswordIn(BaseModel):
    phone: str = Field(min_length=10, max_length=20)

class ResetPasswordIn(BaseModel):
    phone: str = Field(min_length=10, max_length=20)
    otp: str = Field(min_length=6, max_length=6)
    new_password: str = Field(min_length=8, max_length=128)

class PINSetIn(BaseModel):
    pin: str = Field(min_length=4, max_length=8, pattern=r"^[0-9]+$")

class PINVerifyIn(BaseModel):
    pin: str = Field(min_length=4, max_length=8, pattern=r"^[0-9]+$")


def db_dep():
    db = SessionLocal()
    try: yield db
    finally: db.close()

def verify_captcha(token: Optional[str]):
    secret = os.getenv("RECAPTCHA_SECRET_KEY", "")
    if not secret: return  # local development only; configure secret in production
    if not token: raise HTTPException(400, "Please complete the CAPTCHA")
    try:
        response = httpx.post("https://www.google.com/recaptcha/api/siteverify", data={"secret": secret, "response": token}, timeout=8)
        if not response.json().get("success"): raise HTTPException(400, "CAPTCHA verification failed")
    except httpx.HTTPError:
        raise HTTPException(503, "CAPTCHA verification service unavailable")

def create_token(user: User):
    exp = datetime.now(timezone.utc) + timedelta(minutes=int(os.getenv("ACCESS_TOKEN_MINUTES", "720")))
    return jwt.encode({"sub": str(user.id), "exp": exp}, JWT_SECRET, algorithm=JWT_ALG)

def current_user(creds: HTTPAuthorizationCredentials = Depends(bearer), db: Session = Depends(db_dep)):
    if not creds: raise HTTPException(401, "Sign in required")
    try: uid = int(jwt.decode(creds.credentials, JWT_SECRET, algorithms=[JWT_ALG])["sub"])
    except (JWTError, ValueError, KeyError): raise HTTPException(401, "Invalid or expired session")
    user = db.get(User, uid)
    if not user: raise HTTPException(401, "Account not found")
    return user

def user_json(u): return {"id":u.id,"name":u.name,"phone":u.phone,"email":u.email,"gender":u.gender,"language":u.preferred_language,"pin_enabled":bool(u.pin_hash),"phone_verified":bool(u.phone_verified)}
def complaint_json(c):
    return {
        "id": c.id,
        "reference": c.reference,
        "title": c.title,
        "description": c.description,
        "department": c.department,
        "category": c.category,
        "status": c.status,
        "latitude": c.latitude,
        "longitude": c.longitude,
        "address": c.address,
        "has_media": bool(
            c.media_path and c.media_path.startswith("complaints/")
        ),
        "is_duplicate": bool(c.is_duplicate),
        "duplicate_of": c.duplicate_of,
        "created_at": (
            c.created_at.isoformat() if c.created_at else None
        )
    }
def haversine_m(lat1, lon1, lat2, lon2):
    from math import radians, sin, cos, asin, sqrt
    r=6371000
    dlat=radians(lat2-lat1); dlon=radians(lon2-lon1)
    a=sin(dlat/2)**2+cos(radians(lat1))*cos(radians(lat2))*sin(dlon/2)**2
    return 2*r*asin(sqrt(a))
def support_count(db, complaint_id):
    return db.query(ComplaintSupport).filter(ComplaintSupport.complaint_id==complaint_id).count()

@app.get("/")
def root(): return {"app":"Jan Seva Citizen API","status":"running","docs":"/docs"}

@app.get("/api/location/reverse-geocode")
async def reverse_geocode(latitude: float, longitude: float):
    if not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
        raise HTTPException(status_code=400, detail="Invalid coordinates")

    url = "https://nominatim.openstreetmap.org/reverse"

    params = {
        "format": "jsonv2",
        "lat": latitude,
        "lon": longitude,
        "zoom": 18,
        "addressdetails": 1
    }

    headers = {
        "User-Agent": "JanSevaCitizenPortal/1.0"
    }

    try:
        async with httpx.AsyncClient(timeout=12) as client:
            response = await client.get(
                url,
                params=params,
                headers=headers
            )
            response.raise_for_status()
            data = response.json()

        address = data.get("address", {})

        parts = [
            address.get("house_number"),
            address.get("road"),
            address.get("neighbourhood"),
            address.get("suburb"),
            address.get("village") or address.get("town"),
            address.get("city") or address.get("county"),
            address.get("state")
        ]

        readable_address = ", ".join(
            str(part) for part in parts if part
        )

        return {
            "address": readable_address or data.get("display_name", ""),
            "display_name": data.get("display_name", ""),
            "latitude": latitude,
            "longitude": longitude
        }

    except httpx.HTTPError:
        raise HTTPException(
            status_code=502,
            detail="Address lookup service unavailable"
        )


@app.post("/api/auth/register")
def register(data: RegisterIn, db: Session = Depends(db_dep)):
    verify_captcha(data.captcha_token)
    
    if db.query(User).filter(User.phone == data.phone).first(): raise HTTPException(409, "Mobile number already registered")
    user = User(name=data.name.strip(), phone=data.phone.strip(), email=str(data.email) if data.email else None, password_hash=pwd.hash(data.password), preferred_language=data.language)
    db.add(user); db.commit(); db.refresh(user)
    code = f"{secrets.randbelow(1000000):06d}"
    challenge = db.query(OTPChallenge).filter(OTPChallenge.phone == data.phone).first()
    if challenge:
        challenge.code_hash = hashlib.sha256(code.encode()).hexdigest(); challenge.expires_at = datetime.utcnow()+timedelta(minutes=int(os.getenv("OTP_EXPIRY_MINUTES","5"))); challenge.verified = False; challenge.created_at = datetime.utcnow()
    else:
        db.add(OTPChallenge(phone=data.phone, code_hash=hashlib.sha256(code.encode()).hexdigest(), expires_at=datetime.utcnow()+timedelta(minutes=int(os.getenv("OTP_EXPIRY_MINUTES","5"))), verified=False))
    db.commit()
    # Production SMS delivery through AWS SNS (credentials should come from an IAM role, not source code).
    if os.getenv("AWS_SNS_ENABLED", "false").lower() == "true":
        try:
            import boto3
            boto3.client("sns", region_name=os.getenv("AWS_REGION", "ap-south-1")).publish(
                PhoneNumber=data.phone, Message=f"Your Jan Seva verification code is {code}. It expires in 5 minutes."
            )
        except Exception as exc:
            raise HTTPException(502, "Could not send verification SMS. Check AWS SNS configuration.") from exc
    else:
        print(f"[JAN SEVA DEV OTP] {data.phone}: {code}")
    result = {"message":"Registration created. Verify the OTP sent to your mobile.","phone":data.phone}
    if os.getenv("DEMO_MODE", "false").lower() == "true": result["dev_otp"] = code
    return result

@app.post("/api/auth/verify-otp")
def verify_otp(data: OTPIn, db: Session = Depends(db_dep)):
    phone = data.phone.strip()

    user = db.query(User).filter(User.phone == phone).first()
    if not user:
        raise HTTPException(404, "Account not found")

    item = db.query(OTPChallenge).filter(
        OTPChallenge.phone == phone
    ).first()

    if (
        not item
        or datetime.utcnow() > item.expires_at
        or not secrets.compare_digest(
            item.code_hash,
            hashlib.sha256(data.otp.encode()).hexdigest()
        )
    ):
        raise HTTPException(400, "Invalid or expired OTP")

    item.verified = True
    user.phone_verified = True
    db.commit()

    return {
        "message": "Mobile verified",
        "access_token": create_token(user),
        "token_type": "bearer",
        "user": user_json(user)
    }

@app.post("/api/auth/resend-otp")
def resend_otp(data: ResendOTPIn, db: Session = Depends(db_dep)):
    phone = data.phone.strip()

    user = db.query(User).filter(User.phone == phone).first()

    generic = {
        "message": "If this account needs verification, a new OTP has been generated."
    }

    if not user or user.phone_verified:
        return generic

    code = f"{secrets.randbelow(1000000):06d}"
    expiry = datetime.utcnow() + timedelta(
        minutes=int(os.getenv("OTP_EXPIRY_MINUTES", "5"))
    )

    challenge = db.query(OTPChallenge).filter(
        OTPChallenge.phone == phone
    ).first()

    if challenge:
        challenge.code_hash = hashlib.sha256(code.encode()).hexdigest()
        challenge.expires_at = expiry
        challenge.verified = False
        challenge.created_at = datetime.utcnow()
    else:
        db.add(OTPChallenge(
            phone=phone,
            code_hash=hashlib.sha256(code.encode()).hexdigest(),
            expires_at=expiry,
            verified=False
        ))

    db.commit()

    if os.getenv("AWS_SNS_ENABLED", "false").lower() == "true":
        raise HTTPException(
            503,
            "SMS resend is not configured for this demo flow."
        )

    print(f"[JAN SEVA DEV OTP] {phone}: {code}")

    if os.getenv("DEV_RETURN_OTP", "false").lower() == "true":
        generic["dev_otp"] = code

    return generic



@app.post("/api/auth/login")
def login(data: LoginIn, db: Session = Depends(db_dep)):
    verify_captcha(data.captcha_token)
    user = db.query(User).filter(User.phone == data.phone).first()
    if not user or not pwd.verify(data.password, user.password_hash): raise HTTPException(401, "Invalid mobile number or password")
    if not user.phone_verified: raise HTTPException(403, "Verify your mobile number using OTP before signing in")
    return {"access_token":create_token(user),"token_type":"bearer","user":user_json(user)}

@app.post("/api/auth/forgot-password")
def forgot_password(data: ForgotPasswordIn, db: Session = Depends(db_dep)):
    # Use a generic response so callers cannot discover whether a mobile number is registered.
    user = db.query(User).filter(User.phone == data.phone.strip()).first()
    generic = {"message":"If this mobile number is registered, a recovery OTP has been sent."}
    if not user:
        return generic
 
    code = f"{secrets.randbelow(1000000):06d}"
    challenge = db.query(OTPChallenge).filter(OTPChallenge.phone == user.phone).first()
    expiry = datetime.utcnow() + timedelta(minutes=int(os.getenv("OTP_EXPIRY_MINUTES", "5")))
    if challenge:
        challenge.code_hash = hashlib.sha256(code.encode()).hexdigest()
        challenge.expires_at = expiry
        challenge.verified = False
        challenge.created_at = datetime.utcnow()
    else:
        db.add(OTPChallenge(phone=user.phone, code_hash=hashlib.sha256(code.encode()).hexdigest(), expires_at=expiry, verified=False))
    db.commit()
    if os.getenv("AWS_SNS_ENABLED", "false").lower() == "true":
        try:
            import boto3
            boto3.client("sns", region_name=os.getenv("AWS_REGION", "ap-south-1")).publish(PhoneNumber=user.phone, Message=f"Your JanSeva password reset code is {code}. It expires in 5 minutes.")
        except Exception as exc:
            raise HTTPException(502, "Could not send recovery SMS. Check SMS provider configuration.") from exc
    else:
        print(f"[JAN SEVA DEV PASSWORD RESET OTP] {user.phone}: {code}")

    if os.getenv("DEMO_MODE", "false").lower() == "true":
        generic["dev_otp"] = code

    return generic

@app.post("/api/auth/reset-password")
def reset_password(data: ResetPasswordIn, db: Session = Depends(db_dep)):
    user = db.query(User).filter(User.phone == data.phone.strip()).first()
    challenge = db.query(OTPChallenge).filter(OTPChallenge.phone == data.phone.strip()).first()
    submitted_hash = hashlib.sha256(data.otp.encode()).hexdigest()
    if not user or (not user.phone_verified and os.getenv("DEMO_MODE", "false").lower() != "true") or not challenge or datetime.utcnow() > challenge.expires_at or not secrets.compare_digest(challenge.code_hash, submitted_hash):
        raise HTTPException(400, "Invalid or expired recovery code. Request a new OTP and try again.")
    if pwd.verify(data.new_password, user.password_hash):
        raise HTTPException(400, "Choose a password different from your current password.")
    user.password_hash = pwd.hash(data.new_password)
    db.delete(challenge)
    db.commit()
    return {"message":"Password reset successfully. Please sign in with your new password."}

@app.get("/api/auth/me")
def me(user: User = Depends(current_user)): return user_json(user)

@app.patch("/api/profile/language")
def update_language(data: LanguageIn, user: User = Depends(current_user), db: Session = Depends(db_dep)):
    if data.language not in ["en","kn","hi"]: raise HTTPException(400,"Unsupported language")
    user.preferred_language=data.language; db.commit(); return {"language":user.preferred_language}

@app.get("/api/profile")
def get_profile(user: User = Depends(current_user)):
    return user_json(user)


@app.put("/api/profile")
def update_profile(
    data: ProfileUpdateIn,
    user: User = Depends(current_user),
    db: Session = Depends(db_dep)
):
    user.name = data.name.strip()
    user.email = str(data.email) if data.email else None
    user.gender = data.gender.strip() if data.gender else None

    if data.phone and data.phone.strip():
        new_phone = data.phone.strip()

        existing_user = db.query(User).filter(
            User.phone == new_phone,
            User.id != user.id
        ).first()

        if existing_user:
            raise HTTPException(
                status_code=409,
                detail="This mobile number is already registered."
            )

        if user.phone != new_phone:
            user.phone = new_phone
            user.phone_verified = False

    db.commit()
    db.refresh(user)

    return {
        "message": "Profile updated successfully",
        "user": user_json(user)
    }


@app.post("/api/profile/change-password")
def change_password(data: PasswordChangeIn, user: User = Depends(current_user), db: Session = Depends(db_dep)):
    if not pwd.verify(data.current_password, user.password_hash):
        raise HTTPException(400,"Current password is incorrect")
    if data.current_password == data.new_password:
        raise HTTPException(400,"Choose a different new password")
    user.password_hash = pwd.hash(data.new_password)
    db.commit()
    return {"message":"Password changed successfully. Please sign in again if you are using another device."}

@app.post("/api/profile/pin")
def set_pin(data: PINSetIn, user: User = Depends(current_user), db: Session = Depends(db_dep)):
    user.pin_hash = pwd.hash(data.pin)
    db.commit()
    return {"message":"PIN enabled/updated successfully","pin_enabled":True}

@app.delete("/api/profile/pin")
def remove_pin(user: User = Depends(current_user), db: Session = Depends(db_dep)):
    user.pin_hash = None
    db.commit()
    return {"message":"PIN removed","pin_enabled":False}

@app.post("/api/profile/verify-pin")
def verify_pin(data: PINVerifyIn, user: User = Depends(current_user)):
    if not user.pin_hash:
        raise HTTPException(400,"PIN is not configured")
    if not pwd.verify(data.pin, user.pin_hash):
        raise HTTPException(401,"Incorrect PIN")
    return {"verified":True}

@app.get("/api/profile/activity")
def profile_activity(user: User = Depends(current_user), db: Session = Depends(db_dep)):
    complaints = db.query(Complaint).filter(Complaint.user_id==user.id).order_by(Complaint.created_at.desc()).all()
    return {"complaints": [complaint_json(c) for c in complaints], "total":len(complaints), "recent": [complaint_json(c) for c in complaints[:10]]}

@app.get("/api/profile/help")
def profile_help():
    return {"items":[
        {"question":"How do I submit a complaint?","answer":"Open New Complaint, describe the issue, choose the category and department, add location if available, then submit."},
        {"question":"How can I track my complaint?","answer":"Open My Issues to view your complaint reference and current status."},
        {"question":"Can I use Jan Seva in my language?","answer":"Choose your preferred language from the language selector. Language availability depends on the current app configuration."},
        {"question":"Is this an official government portal?","answer":"Jan Seva is a demonstration citizen-service project and is not an official government website."},
    ]}

@app.get("/api/profile/about")
def profile_about():
    return {"app_name":"Jan Seva Citizen Portal","version":app.version,"description":"Multilingual citizen-service demonstration platform for complaint submission and public-service guidance.","official_status":"Demonstration project; not an official government website."}

@app.post("/api/auth/logout")
def logout():
    # JWT is stateless; client should securely discard its token.
    return {"message":"Logged out. Please clear the saved access token on this device."}


@app.get("/api/dashboard/summary")
def dashboard_summary(user: User = Depends(current_user), db: Session = Depends(db_dep)):
    rows = db.query(Complaint.status, func.count(Complaint.id)).filter(Complaint.user_id == user.id).group_by(Complaint.status).all()
    counts = {str(status).lower().replace(" ", "_"): count for status, count in rows}
    total = sum(counts.values())
    pending = sum(v for k, v in counts.items() if k in {"submitted", "under_review", "pending"})
    in_progress = sum(v for k, v in counts.items() if k in {"assigned", "in_progress", "under_inspection", "action_initiated"})
    resolved = sum(v for k, v in counts.items() if k in {"resolved", "closed"})
    supported = db.query(ComplaintSupport).filter(ComplaintSupport.user_id == user.id).count()
    unread = db.query(CitizenNotification).filter(CitizenNotification.user_id == user.id, CitizenNotification.is_read == False).count()
    return {"total": total, "pending": pending, "in_progress": in_progress, "resolved": resolved, "supported": supported, "unread_notifications": unread}

@app.get("/api/complaints/{reference}/timeline")
def complaint_timeline(reference: str, user: User = Depends(current_user), db: Session = Depends(db_dep)):
    c = db.query(Complaint).filter(Complaint.reference == reference, Complaint.user_id == user.id).first()
    if not c: raise HTTPException(404, "Complaint not found")
    events = db.query(ComplaintEvent).filter(ComplaintEvent.complaint_id == c.id).order_by(ComplaintEvent.created_at.asc(), ComplaintEvent.id.asc()).all()
    return {"complaint": complaint_json(c), "events": [{"event": e.event, "status": e.status, "remarks": e.remarks, "actor_role": e.actor_role, "created_at": e.created_at.isoformat() if e.created_at else None} for e in events]}

@app.get("/api/complaints/{reference}/audit")
def complaint_audit(reference: str, user: User = Depends(current_user), db: Session = Depends(db_dep)):
    c = db.query(Complaint).filter(Complaint.reference == reference, Complaint.user_id == user.id).first()
    if not c: raise HTTPException(404, "Complaint not found")
    events = db.query(ComplaintEvent).filter(ComplaintEvent.complaint_id == c.id).order_by(ComplaintEvent.created_at.asc(), ComplaintEvent.id.asc()).all()
    return [{"event": e.event, "status": e.status, "remarks": e.remarks, "created_at": e.created_at.isoformat() if e.created_at else None} for e in events]

@app.get("/api/notifications")
def list_notifications(user: User = Depends(current_user), db: Session = Depends(db_dep)):
    items = db.query(CitizenNotification).filter(CitizenNotification.user_id == user.id).order_by(CitizenNotification.created_at.desc()).limit(100).all()
    return [{"id": n.id, "title": n.title, "message": n.message, "kind": n.kind, "is_read": n.is_read, "created_at": n.created_at.isoformat() if n.created_at else None, "complaint_id": n.complaint_id} for n in items]

@app.post("/api/notifications/{notification_id}/read")
def mark_notification_read(notification_id: int, user: User = Depends(current_user), db: Session = Depends(db_dep)):
    n = db.query(CitizenNotification).filter(CitizenNotification.id == notification_id, CitizenNotification.user_id == user.id).first()
    if not n: raise HTTPException(404, "Notification not found")
    n.is_read = True; db.commit()
    return {"message": "Notification marked as read"}

@app.post("/api/complaints/{reference}/feedback")
def submit_feedback(reference: str, rating: int = Form(...), feedback: str = Form(""), user: User = Depends(current_user), db: Session = Depends(db_dep)):
    if rating < 1 or rating > 5: raise HTTPException(400, "Rating must be between 1 and 5")
    c = db.query(Complaint).filter(Complaint.reference == reference, Complaint.user_id == user.id).first()
    if not c: raise HTTPException(404, "Complaint not found")
    existing = db.query(ComplaintFeedback).filter_by(complaint_id=c.id, user_id=user.id).first()
    if existing:
        existing.rating = rating; existing.feedback = feedback.strip() or None
    else:
        db.add(ComplaintFeedback(complaint_id=c.id, user_id=user.id, rating=rating, feedback=feedback.strip() or None))
    db.add(ComplaintEvent(complaint_id=c.id, event="Citizen feedback submitted", status=c.status, remarks="Feedback received", actor_role="citizen"))
    db.commit()
    return {"message": "Thank you for your feedback"}

@app.get("/api/complaints/nearby")
def nearby_complaints(
    latitude: float,
    longitude: float,
    radius_m: int = 1000,
    category: str = "All",
    user: User = Depends(current_user),
    db: Session = Depends(db_dep)
):
    if not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
        raise HTTPException(400, "Invalid coordinates")

    open_statuses = ["Submitted", "Under Review", "Assigned", "In Progress"]

    if radius_m not in [100, 500, 1000, 5000]:
        raise HTTPException(400, "Radius must be 100, 500, 1000 or 5000 metres")

    query = db.query(Complaint).filter(
        Complaint.status.in_(open_statuses),
        Complaint.latitude.isnot(None),
        Complaint.longitude.isnot(None)
    )

    if category.strip().lower() not in ["all", ""]:
        query = query.filter(Complaint.category.ilike(category.strip()))

    candidates = query.all()
    results = []

    for c in candidates:
        distance = haversine_m(
            latitude, longitude, c.latitude, c.longitude
        )

        if distance <= radius_m:
            results.append({
                "reference": c.reference,
                "title": c.title,
                "category": c.category,
                "department": c.department,
                "description": c.description[:220],
                "status": c.status,
                "distance_m": round(distance),
                "support_count": support_count(db, c.id),
                "supported_by_me": db.query(ComplaintSupport).filter_by(
                    complaint_id=c.id,
                    user_id=user.id
                ).first() is not None,
                    "has_media": bool(
                        c.media_path and
                        c.media_path.startswith(f"complaints/{c.reference}/")
                     ),
                "created_at": (
                    c.created_at.isoformat()
                    if c.created_at else None
                )
            })

    results.sort(key=lambda x: x["distance_m"])
    return {"radius_m": radius_m, "matches": results}
@app.post("/api/complaints/{reference}/support")
def support_complaint(reference: str, user: User = Depends(current_user), db: Session = Depends(db_dep)):
    c=db.query(Complaint).filter(Complaint.reference==reference).first()
    if not c: raise HTTPException(404,"Complaint not found")
    if c.status not in ["Submitted","Under Review","Assigned","In Progress"]: raise HTTPException(400,"This complaint is no longer open for support")
    if db.query(ComplaintSupport).filter_by(complaint_id=c.id,user_id=user.id).first():
        return {"message":"You have already supported this complaint","support_count":support_count(db,c.id),"supported":True}
    db.add(ComplaintSupport(complaint_id=c.id,user_id=user.id))
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        return {"message":"You have already supported this complaint","support_count":support_count(db,c.id),"supported":True}
    return {"message":"Your support was recorded","support_count":support_count(db,c.id),"supported":True}

@app.post("/api/complaints")
def create_complaint(
    data: ComplaintIn,
    user: User = Depends(current_user),
    db: Session = Depends(db_dep)
):
    # Validate GPS coordinates
    if (data.latitude is None) != (data.longitude is None):
        raise HTTPException(
            400,
            "Latitude and longitude must be supplied together"
        )

    # Prepare complaint text
    new_text = f"{data.title} {data.description}".strip()

    new_department = (data.department or "").strip().lower()
    new_category = (data.category or "General").strip().lower()

    possible_duplicate = None

    # Check recent open complaints
    open_statuses = [
        "Submitted",
        "Under Review",
        "Assigned",
        "In Progress"
    ]

    existing_complaints = (
        db.query(Complaint)
        .filter(Complaint.status.in_(open_statuses))
        .order_by(Complaint.created_at.desc())
        .limit(500)
        .all()
    )

    for old in existing_complaints:

        # Match department and category
        if (old.department or "").strip().lower() != new_department:
            continue

        if (old.category or "General").strip().lower() != new_category:
            continue

        # Compare text similarity
        old_text = f"{old.title} {old.description}".strip()

        similarity = fuzz.token_set_ratio(
            new_text,
            old_text
        )

        if similarity < 82:
            continue

        # Check distance when both complaints have GPS
        if (
            data.latitude is not None
            and data.longitude is not None
            and old.latitude is not None
            and old.longitude is not None
        ):
            lat1 = radians(data.latitude)
            lon1 = radians(data.longitude)
            lat2 = radians(old.latitude)
            lon2 = radians(old.longitude)

            dlat = lat2 - lat1
            dlon = lon2 - lon1

            a = (
                sin(dlat / 2) ** 2
                + cos(lat1) * cos(lat2) * sin(dlon / 2) ** 2
            )

            distance = 6371000 * 2 * asin(sqrt(a))

            if distance > 100:
                continue

        possible_duplicate = old
        break

    # Create the new complaint without deleting or merging anything
    complaint_data = data.model_dump()

    c = Complaint(
        reference="JS-" + uuid.uuid4().hex[:10].upper(),
        user_id=user.id,
        is_duplicate=possible_duplicate is not None,
        duplicate_of=(
            possible_duplicate.id
            if possible_duplicate
            else None
        ),
        **complaint_data
    )

    db.add(c)
    db.flush()

    # Preserve complaint submission event
    db.add(
        ComplaintEvent(
            complaint_id=c.id,
            event="Complaint submitted",
            status=c.status,
            remarks="Complaint received by JanSeva",
            actor_role="citizen"
        )
    )

    # Add an additional event if a possible duplicate is detected
    if possible_duplicate:
        db.add(
            ComplaintEvent(
                complaint_id=c.id,
                event="Possible duplicate detected",
                status=c.status,
                remarks=(
                    f"Possible match with complaint "
                    f"{possible_duplicate.reference}. "
                    "Pending admin verification."
                ),
                actor_role="system"
            )
        )

    # Preserve citizen notification
    if possible_duplicate:
        notification_title = "Complaint submitted for review"
        notification_message = (
            f"Your complaint {c.reference} has been registered "
            "and flagged for verification."
        )
    else:
        notification_title = "Complaint submitted"
        notification_message = (
            f"Your complaint {c.reference} has been registered."
        )

    db.add(
        CitizenNotification(
            user_id=user.id,
            complaint_id=c.id,
            title=notification_title,
            message=notification_message,
            kind="success"
        )
    )

    db.commit()
    db.refresh(c)

    return complaint_json(c)

@app.post("/api/complaints/{reference}/media")
async def upload_media(
    reference: str,
    file: UploadFile = File(...),
    user: User = Depends(current_user),
    db: Session = Depends(db_dep)
):
    c = db.query(Complaint).filter(
        Complaint.reference == reference,
        Complaint.user_id == user.id
    ).first()

    if not c:
        raise HTTPException(404, "Complaint not found")

    allowed_types = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/webp": ".webp",
    }

    if file.content_type not in allowed_types:
        raise HTTPException(
            400,
            "Only JPG, PNG or WEBP images are allowed"
        )

    # Maximum upload size: 10 MB
    MAX_FILE_SIZE = 10 * 1024 * 1024

    content = await file.read(MAX_FILE_SIZE + 1)

    if not content:
        raise HTTPException(400, "The selected image is empty")

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(400, "Image must be 10 MB or smaller")

    # Generate a unique storage path
    name = f"{uuid.uuid4().hex}{allowed_types[file.content_type]}"
    storage_path = f"complaints/{reference}/{name}"

    from urllib.parse import quote

    object_path = "/".join(
        quote(part, safe="") for part in storage_path.split("/")
    )

    upload_url = (
        f"{SUPABASE_URL}/storage/v1/object/"
        f"{SUPABASE_BUCKET}/{object_path}"
    )

    try:
        async with httpx.AsyncClient(timeout=60) as client:
            response = await client.post(
                upload_url,
                headers={
                    **supabase_storage_headers(),
                    "Content-Type": file.content_type,
                    "x-upsert": "true",
                },
                content=content,
            )

        if response.status_code not in (200, 201):
            print(
                "Supabase Storage upload failed:",
                supabase_storage_error(response)
            )
            raise HTTPException(
                502,
                "Could not save the complaint photo. Please try again."
            )

    except HTTPException:
        raise
    except httpx.HTTPError as exc:
        print(
            "Supabase Storage connection failed:",
            type(exc).__name__
        )
        raise HTTPException(
            502,
            "Photo storage is temporarily unavailable."
        )

    c.media_path = storage_path
    db.commit()

    return {
        "message": "Evidence uploaded",
        "has_media": True
    }

@app.get("/api/complaints/{reference}/media-url")
async def complaint_media_url(reference: str, user: User = Depends(current_user), db: Session = Depends(db_dep)):
    c = db.query(Complaint).filter(
        Complaint.reference == reference,
        Complaint.user_id == user.id
    ).first()
    if not c:
        raise HTTPException(404, "Complaint not found")
    if not c.media_path or not c.media_path.startswith(f"complaints/{reference}/"):
        raise HTTPException(404, "No complaint photo is available")

    from urllib.parse import quote
    object_path = "/".join(quote(part, safe="") for part in c.media_path.split("/"))
    sign_url = f"{SUPABASE_URL}/storage/v1/object/sign/{SUPABASE_BUCKET}/{object_path}"

    try:
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post(
                sign_url,
                headers=supabase_storage_headers(),
                json={"expiresIn": 300},
            )
        if response.status_code not in (200, 201):
            print("Supabase signed URL failed:", supabase_storage_error(response))
            raise HTTPException(502, "Could not generate a photo viewing link.")
        signed_path = response.json().get("signedURL") or response.json().get("signedUrl")
        if not signed_path:
            raise HTTPException(502, "Storage service did not return a viewing link.")
        if signed_path.startswith("http://") or signed_path.startswith("https://"):
            view_url = signed_path
        else:
            view_url = f"{SUPABASE_URL}/storage/v1{signed_path if signed_path.startswith('/') else '/' + signed_path}"
        return {"url": view_url, "expires_in": 300}
    except HTTPException:
        raise
    except httpx.HTTPError as exc:
        print("Supabase signed URL connection failed:", type(exc).__name__)
        raise HTTPException(502, "Photo viewing is temporarily unavailable.")

@app.get("/api/complaints/{reference}/nearby-media-url")
async def nearby_complaint_media_url(
    reference: str,
    latitude: float,
    longitude: float,
    radius_m: int = 1000,
    category: str = "All",
    user: User = Depends(current_user),
    db: Session = Depends(db_dep)
):
    # Validate location and radius
    if not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
        raise HTTPException(400, "Invalid coordinates")

    if radius_m not in [100, 500, 1000, 5000]:
        raise HTTPException(400, "Invalid radius")

    # Only complaints visible in Nearby Complaints are eligible
    open_statuses = ["Submitted", "Under Review", "Assigned", "In Progress"]

    c = db.query(Complaint).filter(
        Complaint.reference == reference,
        Complaint.status.in_(open_statuses),
        Complaint.latitude.isnot(None),
        Complaint.longitude.isnot(None)
    ).first()

    if not c:
        raise HTTPException(404, "Nearby complaint not found")

    if category.strip().lower() not in ["all", ""]:
        if (c.category or "").strip().lower() != category.strip().lower():
            raise HTTPException(404, "Nearby complaint not found")

    # Verify that the complaint is still within the requested radius
    distance = haversine_m(
        latitude, longitude, c.latitude, c.longitude
    )

    if distance > radius_m:
        raise HTTPException(403, "Complaint is outside the nearby radius")

    if not c.media_path or not c.media_path.startswith(
        f"complaints/{reference}/"
    ):
        raise HTTPException(404, "No complaint photo is available")

    # Generate a short-lived signed URL from private Supabase storage
    from urllib.parse import quote

    object_path = "/".join(
        quote(part, safe="") for part in c.media_path.split("/")
    )

    sign_url = (
        f"{SUPABASE_URL}/storage/v1/object/sign/"
        f"{SUPABASE_BUCKET}/{object_path}"
    )

    try:
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post(
                sign_url,
                headers=supabase_storage_headers(),
                json={"expiresIn": 300},
            )

        if response.status_code not in (200, 201):
            print(
                "Supabase nearby signed URL failed:",
                supabase_storage_error(response)
            )
            raise HTTPException(
                502, "Could not generate a photo viewing link."
            )

        signed_path = (
            response.json().get("signedURL")
            or response.json().get("signedUrl")
        )

        if not signed_path:
            raise HTTPException(
                502, "Storage service did not return a viewing link."
            )

        if signed_path.startswith(("http://", "https://")):
            view_url = signed_path
        else:
            view_url = (
                f"{SUPABASE_URL}/storage/v1"
                f"{signed_path if signed_path.startswith('/') else '/' + signed_path}"
            )

        return {"url": view_url, "expires_in": 300}

    except HTTPException:
        raise
    except httpx.HTTPError as exc:
        print(
            "Supabase nearby photo connection failed:",
            type(exc).__name__
        )
        raise HTTPException(
            502, "Photo viewing is temporarily unavailable."
        )

@app.get("/api/complaints")
def list_complaints(user: User = Depends(current_user), db: Session = Depends(db_dep)):
    items=db.query(Complaint).filter(Complaint.user_id==user.id).order_by(Complaint.created_at.desc()).all()
    return [complaint_json(c) for c in items]

@app.get("/api/complaints/{reference}")
def get_complaint(reference: str, user: User = Depends(current_user), db: Session = Depends(db_dep)):
    c=db.query(Complaint).filter(Complaint.reference==reference, Complaint.user_id==user.id).first()
    if not c: raise HTTPException(404,"Complaint not found")
    return complaint_json(c)
@app.post("/api/complaints/{reference}/withdraw")
def withdraw_complaint(
    reference: str,
    user: User = Depends(current_user),
    db: Session = Depends(db_dep)
):
    complaint = db.query(Complaint).filter(
        Complaint.reference == reference,
        Complaint.user_id == user.id
    ).first()

    if not complaint:
        raise HTTPException(404, "Complaint not found")

    if complaint.status != "Submitted":
        raise HTTPException(
            400,
            "Only complaints that have not yet been processed can be withdrawn."
        )

    complaint.status = "Withdrawn"

    db.add(ComplaintEvent(
        complaint_id=complaint.id,
        event="Complaint withdrawn",
        status="Withdrawn",
        remarks="Complaint withdrawn by the citizen.",
        actor_role="citizen"
    ))

    db.commit()

    return {"message": "Complaint withdrawn successfully"}




@app.post("/api/ai/assist")
def ai_assist(data: AIIn, user: User = Depends(current_user)):
    import time

    try:
        # 1. Check Gemini API configuration
        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise ValueError("GEMINI_API_KEY is not configured")

        client = genai.Client(api_key=api_key)

        # 2. Supported languages
        languages = {
            "en": "English",
            "kn": "Kannada",
            "ta": "Tamil",
            "te": "Telugu",
            "ml": "Malayalam",
            "hi": "Hindi"
        }

        language = languages.get(data.language, "English")
        message = data.message.strip()

        if len(message) < 2:
            return {
                "answer": "Please explain your question in a few words.",
                "suggested_department": "General Civic Services",
                "disclaimer": "AI suggestions are informational."
            }

        # 3. Read previous conversation messages
        conversation_history = data.history[-10:]

        history_messages = []

        for item in conversation_history:
            if not isinstance(item, dict):
                continue

            role = item.get("role")
            content = item.get("content")

            if role in ["user", "assistant"] and isinstance(content, str):
                content = content.strip()

                if content:
                    history_messages.append(
                        f"{role}: {content[:2000]}"
                    )

        conversation_context = "\n".join(history_messages)

        # 4. JanSeva AI instructions
        instructions = f"""
You are JanSeva AI, a helpful Indian citizen services assistant.

Reply ONLY in {language}.
Use simple, friendly, conversational language.

Your responsibilities:
- Guide citizens about government and civic services.
- Explain birth and death certificate procedures.
- Help with roads, potholes, water, electricity, garbage,
  drainage, streetlights and public facilities.
- Explain how citizens can submit and track complaints.
- Ask one relevant question at a time.
- Understand spelling mistakes and incomplete sentences.
- Remember information provided earlier in the conversation.
- Do not ask for the city again if the citizen has already provided it.
- Continue the existing conversation instead of starting a new greeting.
- Ask for the city or district when local instructions are needed.
- Never invent fees, links, deadlines or official rules.
- Never claim a complaint or certificate has been submitted.
- Keep answers clear and reasonably short.
"""

        # 5. Prepare the complete message
        if conversation_context:
            gemini_message = (
                f"Previous conversation:\n"
                f"{conversation_context}\n\n"
                f"Current citizen message:\n{message}"
            )
        else:
            gemini_message = message

        # 6. Configure Gemini model
        model = os.getenv(
            "GEMINI_MODEL",
            "gemini-3.1-flash-lite"
        )

        response = None
        last_error = None

        # 7. Retry Gemini requests
        response = None
        last_error = None

        for attempt in range(3):
            try:
                response = client.models.generate_content(
                    model=model,
                    contents=gemini_message,
                    config={
                        "system_instruction": instructions,
                        "max_output_tokens": 400
                    }
                )

                if response.text and response.text.strip():
                    break

                raise ValueError("Empty Gemini response")

            except Exception as exc:
                last_error = exc
                response = None

                error_text = str(exc).lower()

                print(
                    f"Gemini model {model}, "
                    f"attempt {attempt + 1} failed: {exc}"
                )

                # Retry only temporary errors
                temporary_error = (
                    "503" in error_text
                    or "429" in error_text
                    or "unavailable" in error_text
                    or "resource_exhausted" in error_text
                )

                if not temporary_error or attempt == 2:
                    break

                # Wait longer between retries
                wait_time = 5 * (2 ** attempt)
                time.sleep(wait_time)

        if not response or not response.text:
            raise RuntimeError(
                f"Gemini request failed: {last_error}"
            )
                # 8. Extract AI answer
        answer = response.text.strip()

        # Include earlier conversation for department detection
        msg = (
            conversation_context + "\n" + message
        ).lower()

        # 9. Identify suggested department
        if any(x in msg for x in [
            "birth certificate",
            "newborn",
            "birth registration",
            "death certificate",
            "ಜನನ ಪ್ರಮಾಣಪತ್ರ",
            "ಜನನ"
        ]):
            dept = "Birth & Death Registration"

        elif any(x in msg for x in [
            "pothole",
            "potholes",
            "pathhole",
            "road",
            "road damage",
            "ರಸ್ತೆ",
            "सड़क"
        ]):
            dept = "Roads & Infrastructure"

        elif any(x in msg for x in [
            "water",
            "leak",
            "ನೀರು",
            "पानी"
        ]):
            dept = "Water Supply"

        elif any(x in msg for x in [
            "garbage",
            "waste",
            "ಕಸ",
            "कचरा"
        ]):
            dept = "Sanitation"

        elif any(x in msg for x in [
            "electricity",
            "power",
            "streetlight",
            "ವಿದ್ಯುತ್"
        ]):
            dept = "Electricity"

        elif any(x in msg for x in [
            "drainage",
            "sewage",
            "ನೀರು ಹರಿವು"
        ]):
            dept = "Drainage"

        else:
            dept = "General Civic Services"

        # 10. Return response to frontend
        return {
            "answer": answer,
            "suggested_department": dept,
            "disclaimer": (
                "AI suggestions are informational. "
                "Official authorities make final decisions."
            )
        }

    except Exception as e:
        print("JanSeva AI Error:", str(e))

        raise HTTPException(
            status_code=503,
            detail="JanSeva AI is temporarily unavailable. Please try again."
        )
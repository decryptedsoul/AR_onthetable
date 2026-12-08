"""Supabase asymmetric JWT verification and operator-provisioned staff access."""
from dataclasses import dataclass
import re
from urllib.parse import urlsplit
from uuid import UUID

from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import jwt
from sqlalchemy import text
from sqlalchemy.orm import Session

from .models import StaffMembership

bearer = HTTPBearer(auto_error=False)


class SupabaseVerifier:
    def __init__(self, project_url: str):
        parts = urlsplit(project_url)
        if parts.scheme != "https" or not parts.hostname or parts.path not in ("", "/") or parts.query or parts.fragment or parts.username or parts.password:
            raise ValueError("SUPABASE_URL must be an HTTPS project origin")
        self.issuer = project_url.rstrip("/") + "/auth/v1"
        self.keys = jwt.PyJWKClient(self.issuer + "/.well-known/jwks.json", timeout=5, cache_jwk_set=True, lifespan=300)

    def verify(self, token: str) -> str:
        if len(token) > 8192:
            raise HTTPException(401, "Invalid or expired staff session")
        try:
            # Only asymmetric project signing keys; no shared-secret fallback.
            header = jwt.get_unverified_header(token)
            if header.get("alg") not in ("RS256", "ES256") or not isinstance(header.get("kid"), str):
                raise jwt.InvalidTokenError()
            key = self.keys.get_signing_key_from_jwt(token).key
            claims = jwt.decode(token, key, algorithms=[header["alg"]], audience="authenticated", issuer=self.issuer,
                                options={"require": ["exp", "iat", "sub", "iss", "aud"]})
            return str(UUID(claims["sub"]))
        except (jwt.PyJWTError, ValueError, TypeError, KeyError):
            raise HTTPException(401, "Invalid or expired staff session") from None


@dataclass(frozen=True)
class Staff:
    user_id: str
    restaurant_id: str
    role: str
    database_role: str


def require_staff(request: Request, restaurant_id: str,
                  credentials: HTTPAuthorizationCredentials | None = Depends(bearer)) -> Staff:
    if credentials is None:
        raise HTTPException(401, "Staff sign-in required", headers={"WWW-Authenticate": "Bearer"})
    verifier = request.app.state.staff_verifier
    if verifier is None:
        raise HTTPException(503, "Staff authentication is not configured")
    user_id = verifier.verify(credentials.credentials)
    with Session(request.app.state.engine) as session:
        if session.bind.dialect.name == "postgresql":
            privileged = session.scalar(text("SELECT r.rolsuper OR r.rolbypassrls OR EXISTS (SELECT 1 FROM pg_class c WHERE c.relname IN ('dishes','staff_memberships') AND c.relowner=r.oid) FROM pg_roles r WHERE r.rolname=current_user"))
            if privileged:
                raise HTTPException(503, "Staff runtime requires a non-owner database identity")
            session.execute(text("SELECT set_config('app.user_id', :user, true)"), {"user": user_id})
        membership = session.get(StaffMembership, (user_id, restaurant_id))
        if membership is None or not membership.active:
            raise HTTPException(403, "No staff access to this restaurant")
        if not re.fullmatch(r"[a-z_][a-z0-9_]{0,62}", membership.role_name):
            raise HTTPException(503, "Invalid provisioned database role")
        return Staff(user_id, restaurant_id, membership.role, membership.role_name)

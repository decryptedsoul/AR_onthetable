from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
import unittest
from uuid import uuid4

from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi import HTTPException
import jwt
from sqlalchemy.orm import Session

from app.auth import SupabaseVerifier
from app.models import CatalogEditor, StaffMembership
from tests import test_api


class StaffAuthTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
        cls.user = str(uuid4())

    def token(self, **overrides):
        now = datetime.now(timezone.utc)
        claims = {"sub": self.user, "iss": "https://fixture.supabase.co/auth/v1", "aud": "authenticated",
                  "iat": now, "exp": now + timedelta(minutes=5)}
        claims.update(overrides)
        return jwt.encode(claims, self.key, algorithm="RS256", headers={"kid": "fixture-key"})

    def verifier(self):
        verifier = SupabaseVerifier("https://fixture.supabase.co")
        verifier.keys = SimpleNamespace(get_signing_key_from_jwt=lambda _: SimpleNamespace(key=self.key.public_key()))
        return verifier

    def test_signature_expiry_audience_issuer_and_subject(self):
        verifier = self.verifier()
        self.assertEqual(verifier.verify(self.token()), self.user)
        for overrides in ({"aud": "other"}, {"iss": "https://attacker.example/auth/v1"},
                          {"sub": "not-a-uuid"}, {"exp": datetime.now(timezone.utc) - timedelta(minutes=1)}):
            with self.subTest(overrides=overrides), self.assertRaises(HTTPException) as error:
                verifier.verify(self.token(**overrides))
            self.assertEqual(error.exception.status_code, 401)
        wrong_key = rsa.generate_private_key(public_exponent=65537, key_size=2048).public_key()
        verifier.keys = SimpleNamespace(get_signing_key_from_jwt=lambda _: SimpleNamespace(key=wrong_key))
        with self.assertRaises(HTTPException):
            verifier.verify(self.token())

    def test_symmetric_unsigned_and_oversized_tokens_fail_closed(self):
        verifier = self.verifier()
        for token in (jwt.encode({"sub": self.user}, "untrusted-shared-secret" * 2, algorithm="HS256"),
                      jwt.encode({"sub": self.user}, None, algorithm="none"), "x" * 8193):
            with self.subTest(token=token[:16]), self.assertRaises(HTTPException):
                verifier.verify(token)
        for url in ("http://fixture.supabase.co", "https://fixture.supabase.co/path", "https://user:secret@fixture.supabase.co"):
            with self.subTest(url=url), self.assertRaises(ValueError):
                SupabaseVerifier(url)

    def test_session_requires_verified_active_scoped_membership(self):
        fixture = test_api.CatalogTests()
        fixture.setUp()
        try:
            path = "/api/v1/staff/restaurants/coconut-grove/session"
            self.assertEqual(fixture.client.get(path).status_code, 401)
            headers = {"Authorization": "Bearer " + self.token()}
            self.assertEqual(fixture.client.get(path, headers=headers).status_code, 503)
            fixture.app.state.staff_verifier = self.verifier()
            self.assertEqual(fixture.client.get(path, headers=headers).status_code, 403)
            with Session(fixture.app.state.engine) as session:
                session.add(CatalogEditor(role_name="fixture_editor", restaurant_id="coconut-grove"))
                session.flush()
                session.add(StaffMembership(user_id=self.user, restaurant_id="coconut-grove", role_name="fixture_editor", role="editor", active=True))
                session.commit()
            response = fixture.client.get(path, headers=headers)
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json(), {"user_id": self.user, "restaurant_id": "coconut-grove", "role": "editor"})
            self.assertNotIn("fixture_editor", response.text)
            self.assertEqual(fixture.client.get("/api/v1/staff/restaurants/other/session", headers=headers).status_code, 403)
            with Session(fixture.app.state.engine) as session:
                session.get(StaffMembership, (self.user, "coconut-grove")).active = False
                session.commit()
            self.assertEqual(fixture.client.get(path, headers=headers).status_code, 403)
            self.assertEqual(fixture.client.get("/api/health").status_code, 200)
        finally:
            fixture.tearDown()

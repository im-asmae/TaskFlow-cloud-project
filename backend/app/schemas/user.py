"""Schémas Pydantic des comptes. Le mot de passe n'est jamais renvoyé."""
from datetime import datetime
from typing import Annotated

from pydantic import AfterValidator, BaseModel, ConfigDict, EmailStr, Field, StringConstraints

FullName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=100)]
Email = Annotated[EmailStr, AfterValidator(str.lower)]
NewPassword = Annotated[str, Field(min_length=8, max_length=128)]
Password = Annotated[str, Field(min_length=1, max_length=128)]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")


class UserRegister(Strict):
    full_name: FullName
    email: Email
    password: NewPassword


class UserLogin(Strict):
    email: Email
    password: Password


class ProfileUpdate(Strict):
    full_name: FullName
    email: Email
    current_password: Password | None = None  # exigé si l'e-mail change


class PasswordChange(Strict):
    current_password: Password
    new_password: NewPassword


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: str
    created_at: datetime

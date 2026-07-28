import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../../config/env.js";
import { prisma } from "../../config/prisma.js";
import { AppError } from "../../utils/app-error.js";
import type { LoginInput } from "./auth.schemas.js";
import type { AccessTokenPayload, AuthUser, RoleKey } from "./auth.types.js";
import { demoUsers } from "./demo-users.js";

function mapDatabaseUser(user: {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: {
    key: string;
    name: string;
    permissions: Array<{ permission: { key: string } }>;
  };
}): AuthUser {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: {
      key: user.role.key as RoleKey,
      name: user.role.name,
      permissions: user.role.permissions.map(({ permission }) => permission.key),
    },
  };
}

function authenticateDemo(input: LoginInput): AuthUser {
  const demoUser = demoUsers.find((user) => user.email === input.email);
  if (!demoUser || demoUser.password !== input.password) {
    throw new AppError("Invalid email or password", 401);
  }
  const { password: _password, ...safeUser } = demoUser;
  void _password;
  return safeUser;
}

export async function authenticate(input: LoginInput): Promise<AuthUser> {
  if (env.DEMO_AUTH_MODE) return authenticateDemo(input);

  const user = await prisma.user.findFirst({
    where: { email: input.email, status: "ACTIVE", deletedAt: null },
    include: {
      role: {
        include: {
          permissions: { include: { permission: true } },
        },
      },
    },
  });

  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new AppError("Invalid email or password", 401);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });
  return mapDatabaseUser(user);
}

export function signAccessToken(user: AuthUser) {
  const payload: AccessTokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role.key,
  };
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
    issuer: "orbitdesk-api",
    audience: "orbitdesk-web",
  };
  return jwt.sign(payload, env.JWT_SECRET, options);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    return jwt.verify(token, env.JWT_SECRET, {
      issuer: "orbitdesk-api",
      audience: "orbitdesk-web",
    }) as AccessTokenPayload;
  } catch {
    throw new AppError("Your session is invalid or has expired", 401);
  }
}

export async function getUserByToken(payload: AccessTokenPayload): Promise<AuthUser> {
  if (env.DEMO_AUTH_MODE) {
    const user = demoUsers.find((candidate) => candidate.id === payload.sub);
    if (!user) throw new AppError("User account was not found", 401);
    const { password: _password, ...safeUser } = user;
    void _password;
    return safeUser;
  }

  const user = await prisma.user.findFirst({
    where: { id: payload.sub, status: "ACTIVE", deletedAt: null },
    include: {
      role: {
        include: {
          permissions: { include: { permission: true } },
        },
      },
    },
  });
  if (!user) throw new AppError("User account was not found", 401);
  return mapDatabaseUser(user);
}

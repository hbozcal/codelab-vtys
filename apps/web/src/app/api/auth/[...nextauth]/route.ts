import { NextResponse } from "next/server";
import { handlers, isAuthConfigured } from "@/lib/auth";

export const GET = isAuthConfigured()
  ? handlers.GET
  : () =>
      NextResponse.json(
        { error: "Kimlik doğrulama yapılandırılmamış." },
        { status: 503 }
      );

export const POST = isAuthConfigured()
  ? handlers.POST
  : () =>
      NextResponse.json(
        { error: "Kimlik doğrulama yapılandırılmamış." },
        { status: 503 }
      );
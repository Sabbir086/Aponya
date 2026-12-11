import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { UserRole, VerificationStatus } from "@/types/database";

function getRoleHome(
  role: UserRole,
  verificationStatus: VerificationStatus
): string {
  if (
    (role === "volunteer" || role === "organization") &&
    verificationStatus !== "verified"
  ) {
    return "/pending-verification";
  }
  return `/dashboard/${role}`;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const pathname = request.nextUrl.pathname;
  const isProtected =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/pending-verification");
  const isAuthPage = pathname === "/login" || pathname === "/register";

  // Public routes (/, /explore, /zones, etc.) do not require auth round-trips
  if (!isProtected && !isAuthPage) {
    return supabaseResponse;
  }

  const hasAuthCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-"));

  // Unauthenticated visitor with no Supabase session cookie
  if (!hasAuthCookie) {
    if (isProtected) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return supabaseResponse;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && isProtected) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user && (isProtected || isAuthPage)) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, verification_status")
      .eq("id", user.id)
      .maybeSingle();

    if (profile) {
      const targetHome = getRoleHome(
        profile.role as UserRole,
        profile.verification_status as VerificationStatus
      );

      if (isAuthPage) {
        const dest = request.nextUrl.clone();
        dest.pathname = targetHome;
        dest.search = "";
        return NextResponse.redirect(dest);
      }

      if (pathname.startsWith("/dashboard")) {
        // Pending/rejected volunteers or organizations cannot access dashboards
        if (targetHome === "/pending-verification") {
          const dest = request.nextUrl.clone();
          dest.pathname = "/pending-verification";
          dest.search = "";
          return NextResponse.redirect(dest);
        }

        // Enforce strict role separation across /dashboard/<role>
        const segment = pathname.split("/")[2];
        if (segment && segment !== profile.role) {
          const dest = request.nextUrl.clone();
          dest.pathname = targetHome;
          dest.search = "";
          return NextResponse.redirect(dest);
        }
      }
    }
  }

  return supabaseResponse;
}

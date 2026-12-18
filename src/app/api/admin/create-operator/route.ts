import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getMongoDb } from "@/lib/mongodb";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    const role = (session?.user as Record<string, unknown> | undefined)?.role;
    if (!session?.user || role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Only Admin can create Operator accounts." },
        { status: 403 }
      );
    }

    const { name, email, phone, password, area } = await req.json();
    if (!name || !email || !phone || !password) {
      return NextResponse.json(
        { success: false, message: "Name, email, phone, and password are required." },
        { status: 400 }
      );
    }

    const db = await getMongoDb();
    const existing = await db.collection("user").findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json(
        { success: false, message: "A user with this email already exists." },
        { status: 409 }
      );
    }

    await auth.api.signUpEmail({
      body: {
        name,
        email: email.toLowerCase(),
        password,
        phone,
        area: area || "Dhaka",
      },
    });

    await db.collection("user").updateOne(
      { email: email.toLowerCase() },
      {
        $set: {
          role: "operator",
          phone,
          area: area || "Dhaka",
          isActive: true,
        },
      }
    );

    return NextResponse.json(
      { success: true, message: "Operator account created successfully." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create operator error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create operator account." },
      { status: 500 }
    );
  }
}

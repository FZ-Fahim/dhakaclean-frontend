import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getMongoDb } from "@/lib/mongodb";

const DEMO_USERS = [
  {
    name: "DhakaClean Admin",
    email: "admin@dhakaclean.com",
    password: "Admin@1234",
    role: "admin",
    phone: "+880 1711-100001",
    area: "Gulshan",
    address: "House 12, Road 71, Gulshan 2, Dhaka 1212",
  },
  {
    name: "Rafiqul Islam (Operator)",
    email: "operator@dhakaclean.com",
    password: "Operator@1234",
    role: "operator",
    phone: "+880 1711-200002",
    area: "Dhanmondi",
    address: "Road 9/A, Dhanmondi, Dhaka 1209",
  },
  {
    name: "Nusrat Jahan (Customer)",
    email: "customer@dhakaclean.com",
    password: "Customer@1234",
    role: "customer",
    phone: "+880 1711-300003",
    area: "Banani",
    address: "Block E, Road 11, Banani, Dhaka 1213",
  },
];

export async function POST(req: NextRequest) {
  try {
    const setupKey = req.headers.get("x-setup-key");
    if (
      process.env.NODE_ENV === "production" &&
      setupKey !== process.env.BETTER_AUTH_SECRET
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getMongoDb();
    const results: Array<{ email: string; role: string; status: string }> = [];

    for (const demo of DEMO_USERS) {
      const existing = await db.collection("user").findOne({ email: demo.email });
      if (existing) {
        await db.collection("user").updateOne(
          { email: demo.email },
          {
            $set: {
              role: demo.role,
              phone: demo.phone,
              area: demo.area,
              address: demo.address,
              isActive: true,
            },
          }
        );
        results.push({ email: demo.email, role: demo.role, status: "updated" });
        continue;
      }

      await auth.api.signUpEmail({
        body: {
          name: demo.name,
          email: demo.email,
          password: demo.password,
          phone: demo.phone,
          area: demo.area,
          address: demo.address,
        },
      });

      await db.collection("user").updateOne(
        { email: demo.email },
        {
          $set: {
            role: demo.role,
            isActive: true,
          },
        }
      );

      results.push({ email: demo.email, role: demo.role, status: "created" });
    }

    return NextResponse.json({ success: true, users: results });
  } catch (error) {
    console.error("Seed users error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to seed demo users",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

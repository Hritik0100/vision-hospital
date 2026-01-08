import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

// default user roles. can add / remove based on the project as needed
export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
);
export type Role = Infer<typeof roleValidator>;

const schema = defineSchema(
  {
    // default auth tables using convex auth.
    ...authTables, // do not remove or modify

    // the users table is the default users table that is brought in by the authTables
    users: defineTable({
      name: v.optional(v.string()), // name of the user. do not remove
      image: v.optional(v.string()), // image of the user. do not remove
      email: v.optional(v.string()), // email of the user. do not remove
      emailVerificationTime: v.optional(v.number()), // email verification time. do not remove
      isAnonymous: v.optional(v.boolean()), // is the user anonymous. do not remove

      role: v.optional(roleValidator), // role of the user. do not remove
    }).index("email", ["email"]), // index for the email. do not remove or modify

    // Blood Bank - Donors Table
    bloodDonors: defineTable({
      full_name: v.string(),
      mobile_number: v.string(),
      gender: v.string(),
      age: v.number(),
      blood_group: v.string(),
      blood_pressure: v.string(),
      diseases: v.string(),
      medications: v.string(),
      last_donation_date: v.optional(v.string()),
      weight: v.number(),
      email: v.optional(v.string()),
      registered_at: v.string(),
      hospital_id: v.string(),
      user_id: v.id("users"),
    })
      .index("by_user", ["user_id"])
      .index("by_hospital", ["hospital_id"])
      .index("by_blood_group", ["blood_group"]),

    // Blood Bank - Requests Table
    bloodRequests: defineTable({
      blood_group: v.string(),
      quantity_units: v.number(),
      status: v.string(),
      requested_at: v.string(),
      fulfilled_at: v.optional(v.string()),
      fulfilled_by_donor_id: v.optional(v.id("bloodDonors")),
      hospital_id: v.string(),
      user_id: v.id("users"),
    })
      .index("by_user", ["user_id"])
      .index("by_hospital", ["hospital_id"])
      .index("by_status", ["status"])
      .index("by_blood_group", ["blood_group"]),
  },
  {
    schemaValidation: false,
  },
);

export default schema;

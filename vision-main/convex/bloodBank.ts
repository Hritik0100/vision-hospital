import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentUser } from "./users";
import type { MutationCtx, QueryCtx } from "./_generated/server";

/**
 * Blood Bank Module
 * Handles blood donor registration and blood request management
 */

// ============================================================================
// DONOR MUTATIONS
// ============================================================================

/**
 * Register a new blood donor
 */
export const registerDonor = mutation({
  args: {
    full_name: v.string(),
    mobile_number: v.string(),
    gender: v.string(),
    age: v.number(),
    blood_group: v.string(),
    blood_pressure: v.string(),
    diseases: v.string(),
    medications: v.string(),
    weight: v.number(),
    email: v.optional(v.string()),
    hospital_id: v.string(),
  },
  handler: async (ctx: MutationCtx, args: any) => {
    const user = await getCurrentUser(ctx);
    
    if (!user) {
      throw new Error("Must be authenticated to register as a donor");
    }

    // Validate donor eligibility
    if (args.age < 18 || args.age > 65) {
      throw new Error("Donor age must be between 18 and 65 years");
    }

    if (args.weight < 45) {
      throw new Error("Minimum donor weight must be 45 kg");
    }

    // Create donor record
    const donorId = await ctx.db.insert("bloodDonors", {
      full_name: args.full_name,
      mobile_number: args.mobile_number,
      gender: args.gender,
      age: args.age,
      blood_group: args.blood_group,
      blood_pressure: args.blood_pressure,
      diseases: args.diseases,
      medications: args.medications,
      weight: args.weight,
      email: args.email,
      registered_at: new Date().toISOString(),
      hospital_id: args.hospital_id,
      user_id: user._id,
    });

    return { donor_id: donorId, success: true };
  },
});

// ============================================================================
// DONOR QUERIES
// ============================================================================

/**
 * Get all donors (with optional filters)
 */
export const getDonors = query({
  args: {
    hospital_id: v.optional(v.string()),
    blood_group: v.optional(v.string()),
    limit: v.optional(v.number()),
    offset: v.optional(v.number()),
  },
  handler: async (ctx: QueryCtx, args: any) => {
    let queryBuilder = ctx.db.query("bloodDonors");

    if (args.hospital_id) {
      queryBuilder = queryBuilder.filter((q: any) => q.eq(q.field("hospital_id"), args.hospital_id));
    }

    if (args.blood_group) {
      queryBuilder = queryBuilder.filter((q: any) => q.eq(q.field("blood_group"), args.blood_group));
    }

    const donors = await queryBuilder.collect();

    // Apply pagination
    const offset = args.offset || 0;
    const limit = args.limit || 50;
    const paginated = donors.slice(offset, offset + limit);

    return {
      donors: paginated,
      total: donors.length,
      offset,
      limit,
    };
  },
});

export const getUserDonors = query({
  args: {
    hospital_id: v.optional(v.string()),
  },
  handler: async (ctx: QueryCtx, args: any) => {
    const user = await getCurrentUser(ctx);
    
    if (!user) {
      return { donors: [], total: 0 };
    }

    let queryBuilder = ctx.db
      .query("bloodDonors")
      .filter((q: any) => q.eq(q.field("user_id"), user._id));

    if (args.hospital_id) {
      queryBuilder = queryBuilder.filter((q: any) => q.eq(q.field("hospital_id"), args.hospital_id));
    }

    const donors = await queryBuilder.collect();
    return { donors, total: donors.length };
  },
});

/**
 * Search donors by blood group and hospital
 */
export const searchDonors = query({
  args: {
    blood_group: v.string(),
    hospital_id: v.string(),
  },
  handler: async (ctx: QueryCtx, args: any) => {
    const donors = await ctx.db
      .query("bloodDonors")
      .filter((q: any) =>
        q.and(
          q.eq(q.field("blood_group"), args.blood_group),
          q.eq(q.field("hospital_id"), args.hospital_id)
        )
      )
      .collect();

    return donors;
  },
});

export const getCompatibleDonors = query({
  args: {
    blood_group: v.string(),
    hospital_id: v.string(),
  },
  handler: async (ctx: QueryCtx, args: any) => {
    const compatibleGroups: Record<string, string[]> = {
      "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
      "O+": ["O+", "A+", "B+", "AB+"],
      "A-": ["A-", "A+", "AB-", "AB+"],
      "A+": ["A+", "AB+"],
      "B-": ["B-", "B+", "AB-", "AB+"],
      "B+": ["B+", "AB+"],
      "AB-": ["AB-", "AB+"],
      "AB+": ["AB+"],
    };

    const requested = compatibleGroups[args.blood_group] || [];

    const donors = await ctx.db
      .query("bloodDonors")
      .filter((q: any) => q.eq(q.field("hospital_id"), args.hospital_id))
      .collect();

    // Filter to compatible donors
    const compatible = donors.filter((donor: any) =>
      requested.includes(donor.blood_group)
    );

    return compatible;
  },
});

// ============================================================================
// BLOOD REQUEST MUTATIONS
// ============================================================================

/**
 * Create a new blood request
 */
export const requestBlood = mutation({
  args: {
    blood_group: v.string(),
    quantity_units: v.number(),
    hospital_id: v.string(),
  },
  handler: async (ctx: MutationCtx, args: any) => {
    const user = await getCurrentUser(ctx);
    
    if (!user) {
      throw new Error("Must be authenticated to request blood");
    }

    if (args.quantity_units < 1) {
      throw new Error("Quantity must be at least 1 unit");
    }

    const requestId = await ctx.db.insert("bloodRequests", {
      blood_group: args.blood_group,
      quantity_units: args.quantity_units,
      status: "REQUESTED",
      requested_at: new Date().toISOString(),
      hospital_id: args.hospital_id,
      user_id: user._id,
    });

    // Auto-transition to MATCHING after creation
    await ctx.db.patch(requestId, { status: "MATCHING" });

    return {
      request_id: requestId,
      blood_group: args.blood_group,
      quantity_units: args.quantity_units,
      status: "MATCHING",
      requested_at: new Date().toISOString(),
      hospital_id: args.hospital_id,
    };
  },
});

/**
 * Update blood request status
 */
export const updateRequestStatus = mutation({
  args: {
    request_id: v.id("bloodRequests"),
    status: v.string(),
    fulfilled_by_donor_id: v.optional(v.id("bloodDonors")),
  },
  handler: async (ctx: MutationCtx, args: any) => {
    const request = await ctx.db.get(args.request_id);
    
    if (!request) {
      throw new Error("Blood request not found");
    }

    const validStatuses = ["REQUESTED", "MATCHING", "FULFILLED", "CANCELLED"];
    if (!validStatuses.includes(args.status)) {
      throw new Error(`Invalid status: ${args.status}`);
    }

    const updateData: any = { status: args.status };
    
    if (args.status === "FULFILLED") {
      updateData.fulfilled_at = new Date().toISOString();
      if (args.fulfilled_by_donor_id) {
        updateData.fulfilled_by_donor_id = args.fulfilled_by_donor_id;
      }
    }

    await ctx.db.patch(args.request_id, updateData);

    return { success: true, request_id: args.request_id };
  },
});

/**
 * Cancel a blood request
 */
export const cancelRequest = mutation({
  args: {
    request_id: v.id("bloodRequests"),
  },
  handler: async (ctx: MutationCtx, args: any) => {
    const request = await ctx.db.get(args.request_id);
    
    if (!request) {
      throw new Error("Blood request not found");
    }

    await ctx.db.patch(args.request_id, { status: "CANCELLED" });
    return { success: true, request_id: args.request_id };
  },
});

// ============================================================================
// BLOOD REQUEST QUERIES
// ============================================================================

/**
 * Get all blood requests
 */
export const getBloodRequests = query({
  args: {
    hospital_id: v.optional(v.string()),
    status: v.optional(v.string()),
    limit: v.optional(v.number()),
    offset: v.optional(v.number()),
  },
  handler: async (ctx: QueryCtx, args: any) => {
    let queryBuilder = ctx.db.query("bloodRequests");

    if (args.hospital_id) {
      queryBuilder = queryBuilder.filter((q: any) => q.eq(q.field("hospital_id"), args.hospital_id));
    }

    if (args.status) {
      queryBuilder = queryBuilder.filter((q: any) => q.eq(q.field("status"), args.status));
    }

    const requests = await queryBuilder.order("requested_at", "desc").collect();

    // Apply pagination
    const offset = args.offset || 0;
    const limit = args.limit || 50;
    const paginated = requests.slice(offset, offset + limit);

    return {
      requests: paginated,
      total: requests.length,
      offset,
      limit,
    };
  },
});

/**
 * Get current user's blood requests
 */
export const getUserBloodRequests = query({
  args: {
    hospital_id: v.optional(v.string()),
  },
  handler: async (ctx: QueryCtx, args: any) => {
    const user = await getCurrentUser(ctx);
    
    if (!user) {
      return { requests: [], total: 0 };
    }

    let queryBuilder = ctx.db
      .query("bloodRequests")
      .filter((q: any) => q.eq(q.field("user_id"), user._id));

    if (args.hospital_id) {
      queryBuilder = queryBuilder.filter((q: any) => q.eq(q.field("hospital_id"), args.hospital_id));
    }

    const requests = await queryBuilder.order("requested_at", "desc").collect();
    return { requests, total: requests.length };
  },
});

/**
 * Get blood request statistics
 */
export const getBloodRequestStats = query({
  args: {
    hospital_id: v.string(),
  },
  handler: async (ctx: QueryCtx, args: any) => {
    const requests = await ctx.db
      .query("bloodRequests")
      .filter((q: any) => q.eq(q.field("hospital_id"), args.hospital_id))
      .collect();

    const stats = {
      total: requests.length,
      active: requests.filter((r: any) => r.status === "REQUESTED" || r.status === "MATCHING").length,
      fulfilled: requests.filter((r: any) => r.status === "FULFILLED").length,
      cancelled: requests.filter((r: any) => r.status === "CANCELLED").length,
      byBloodGroup: {} as Record<string, number>,
    };

    // Count by blood group
    requests.forEach((req: any) => {
      stats.byBloodGroup[req.blood_group] = (stats.byBloodGroup[req.blood_group] || 0) + 1;
    });

    return stats;
  },
});

/**
 * Get donor statistics
 */
export const getDonorStats = query({
  args: {
    hospital_id: v.string(),
  },
  handler: async (ctx: QueryCtx, args: any) => {
    const donors = await ctx.db
      .query("bloodDonors")
      .filter((q: any) => q.eq(q.field("hospital_id"), args.hospital_id))
      .collect();

    const stats = {
      total: donors.length,
      byBloodGroup: {} as Record<string, number>,
      byGender: {} as Record<string, number>,
    };

    // Count by blood group and gender
    donors.forEach((donor: any) => {
      stats.byBloodGroup[donor.blood_group] =
        (stats.byBloodGroup[donor.blood_group] || 0) + 1;
      stats.byGender[donor.gender] = (stats.byGender[donor.gender] || 0) + 1;
    });

    return stats;
  },
});

import { pgTable, uuid, text, timestamp, integer } from "drizzle-orm/pg-core";

export const admins = pgTable("admins", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").unique().notNull(),
  password_hash: text("password_hash").notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

export const qr_codes = pgTable("qr_codes", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").unique().notNull(), // "VQR-XXXXXX"
  status: text("status").default("unactivated"), // 'unactivated' | 'activated'
  batch_id: text("batch_id"),
  created_at: timestamp("created_at").defaultNow(),
  activated_at: timestamp("activated_at"),
});

export const vehicle_profiles = pgTable("vehicle_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  qr_code_id: uuid("qr_code_id")
    .references(() => qr_codes.id)
    .unique()
    .notNull(),
  owner_name: text("owner_name").notNull(),
  vehicle_number: text("vehicle_number").notNull(),
  mobile: text("mobile").notNull(),
  whatsapp: text("whatsapp"),
  vehicle_photo_url: text("vehicle_photo_url"),
  created_at: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  buyer_name: text("buyer_name").notNull(),
  buyer_email: text("buyer_email").notNull(),
  buyer_mobile: text("buyer_mobile").notNull(),
  quantity: integer("quantity").notNull(),
  amount_paise: integer("amount_paise").notNull(),
  razorpay_order_id: text("razorpay_order_id"),
  razorpay_payment_id: text("razorpay_payment_id"),
  status: text("status").default("pending"), // 'pending' | 'paid' | 'failed'
  created_at: timestamp("created_at").defaultNow(),
});

export const scan_logs = pgTable("scan_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  qr_code_id: uuid("qr_code_id").references(() => qr_codes.id),
  ip_address: text("ip_address"),
  user_agent: text("user_agent"),
  scanned_at: timestamp("scanned_at").defaultNow(),
});

export type Admin = typeof admins.$inferSelect;
export type QrCode = typeof qr_codes.$inferSelect;
export type VehicleProfile = typeof vehicle_profiles.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type ScanLog = typeof scan_logs.$inferSelect;

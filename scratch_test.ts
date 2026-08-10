import { pgTable, text, varchar, timestamp, boolean } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";

const { Client } = pg;

const reviewTokens = pgTable("review_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  token: text("token").notNull().unique().default(sql`gen_random_uuid()`),
  productId: varchar("product_id"),
  isUsed: boolean("is_used").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

async function main() {
  const query = drizzle(new Client()).insert(reviewTokens).values({}).returning({ token: reviewTokens.token }).toSQL();
  console.log(query);
}

main();

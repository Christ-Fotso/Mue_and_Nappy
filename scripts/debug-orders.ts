
import { db } from "./server/db/index.ts";
import { orders, orderItems, users } from "./shared/schema.ts";

async function checkOrders() {
  console.log("--- Checking Users ---");
  const allUsers = await db.select().from(users);
  console.table(allUsers.map(u => ({ id: u.id, email: u.email, name: u.name })));

  console.log("\n--- Checking Orders ---");
  const allOrders = await db.select().from(orders);
  console.table(allOrders.map(o => ({ 
    id: o.id, 
    userId: o.userId, 
    status: o.status, 
    total: o.totalAmount,
    createdAt: o.createdAt 
  })));

  console.log("\n--- Checking Order Items ---");
  const allItems = await db.select().from(orderItems);
  console.table(allItems.map(i => ({ 
    id: i.id, 
    orderId: i.orderId, 
    productId: i.productId, 
    quantity: i.quantity 
  })));
}

checkOrders().catch(console.error);

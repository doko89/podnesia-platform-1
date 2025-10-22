// TypeScript type validation for database schema
import type {
  Server,
  Category,
  Template,
  TemplateVariable,
  Package,
  Container,
  ContainerVariable,
  BalanceTransaction,
  Coupon,
  UserCoupon,
  Ticket,
  TicketMessage
} from '../db/schema';

// Test that all types are properly exported and usable
const testTypes = {
  server: {} as Server,
  category: {} as Category,
  template: {} as Template,
  templateVariable: {} as TemplateVariable,
  package: {} as Package,
  container: {} as Container,
  containerVariable: {} as ContainerVariable,
  balanceTransaction: {} as BalanceTransaction,
  coupon: {} as Coupon,
  userCoupon: {} as UserCoupon,
  ticket: {} as Ticket,
  ticketMessage: {} as TicketMessage,
};

console.log('✅ All TypeScript types are properly exported and usable');
console.log('📊 Database schema types:');
Object.keys(testTypes).forEach(key => {
  console.log(`   - ${key.charAt(0).toUpperCase() + key.slice(1)}: ✅`);
});
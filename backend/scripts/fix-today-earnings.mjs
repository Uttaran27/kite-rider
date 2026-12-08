import mongoose from 'mongoose';
import { config } from 'dotenv';

config();

const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
await mongoose.connect(process.env.MONGODB_URI);
const result = await mongoose.connection.db.collection('earnings_records').updateMany(
  { status: 'PENDING', earnedOn: { $ne: today } },
  { $set: { earnedOn: today } },
);
console.log('today', today, 'updated', result.modifiedCount);
const rows = await mongoose.connection.db
  .collection('earnings_records')
  .find({ earnedOn: today })
  .project({ deliveryCode: 1, amount: 1, earnedOn: 1, status: 1 })
  .toArray();
console.log(rows);
await mongoose.disconnect();

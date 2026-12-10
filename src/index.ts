import express from "express";
import mongoose from "mongoose";
import authRouter from "./routes/auth";

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});
app.use(authRouter);   // mounted at the root, so /signup and /signin stay the same

async function main() {
  await mongoose.connect(process.env.DATABASE_URL!);
  const users = await mongoose.connection.db!
  .collection("users")
  .find({})
  .toArray();

console.log("Users in database:", users);
  console.log("Database name:", mongoose.connection.name);
  console.log("MongoDB connected");

  app.listen(3001, () => {
    console.log("Server running on port 3001");
  });
}

main().catch(console.error);
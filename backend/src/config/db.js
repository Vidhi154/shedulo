const mongoose = require('mongoose');

const connectDB = async () => {
  const { MONGO_URI } = process.env;
  if (!MONGO_URI) {
    throw new Error('MONGO_URI is not configured');
  }

  await mongoose.connect(MONGO_URI);
  console.log('Database connected');

  // await mongoose.connect(MONGO_URI);

const hello = await mongoose.connection.db.admin().command({
  hello: 1,
});

// console.log("Database connected");

console.log(
  "Replica set:",
  hello.setName || "Standalone MongoDB"
);
};



module.exports = connectDB;
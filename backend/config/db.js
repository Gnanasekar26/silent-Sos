const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      'mongodb+srv://harishseetharamanrama2023cse_db_user:2CGcL729lU9uYs0c@cluster0.p5zvwyo.mongodb.net/silentsos?appName=Cluster0'
    );
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
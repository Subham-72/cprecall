const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb+srv://subhamkumara888_db_user:xm0ZiqzopAROKIiY@cprecall.4zv8mji.mongodb.net/cprecall?retryWrites=true&w=majority');
  const Problem = mongoose.model('Problem', new mongoose.Schema({ patterns: [String] }));
  
  const pipeline = [
    { $unwind: '$patterns' },
    { $group: { _id: '$patterns', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ];
  
  const results = await Problem.aggregate(pipeline);
  console.log(JSON.stringify(results.slice(0, 30), null, 2));
  process.exit(0);
}
run();

const Restaurant = require('../models/Restaurant');

// Demo listings for the portfolio project; replace with verified restaurant partners before commercial use.
const demoRestaurants = [
  ['Deccan Table House','Hyderabad','Jubilee Hills','Telangana & Indian','Slow-cooked regional favourites'],
  ['Charminar Spice Courtyard','Hyderabad','Old City','Hyderabadi','Biryani, kebabs and heritage flavours'],
  ['Olive & Ember','Hyderabad','Banjara Hills','Mediterranean','Wood-fired plates and seasonal produce'],
  ['The Nizami Kitchen','Hyderabad','Gachibowli','Mughlai','Classic dum dishes and family dining'],
  ['Saffron Leaf Social','Hyderabad','Madhapur','Indian Fusion','Contemporary comfort food'],
  ['Lakeview Bistro','Hyderabad','Hussain Sagar','Cafe & Continental','Relaxed dining with lake-side inspiration'],
  ['Coastal Curry Room','Visakhapatnam','MVP Colony','Andhra Coastal','Seafood and coastal Andhra meals'],
  ['Harbour & Hearth','Visakhapatnam','Beach Road','Continental','Modern plates and sunset dining'],
  ['The Eastern Spice Table','Visakhapatnam','Siripuram','Indian','Regional dishes and tandoor specials'],
  ['Blue Bay Kitchen','Visakhapatnam','Rushikonda','Seafood','Fresh coastal-inspired menu'],
  ['Vizag Garden Cafe','Visakhapatnam','Dwaraka Nagar','Cafe','Coffee, brunch and light meals'],
  ['Sailors’ Table','Visakhapatnam','Lawsons Bay','Multi-cuisine','Casual family dining near the coast']
].map((r, i) => ({
  name: r[0], city: r[1], area: r[2], cuisine: r[3], description: r[4],
  image: '', price: ['₹₹','₹₹₹','₹₹'][i % 3], rating: [4.7,4.5,4.6,4.4,4.8,4.3][i % 6],
  capacity: 30 + (i % 5) * 10, isActive: true
}));

async function seedRestaurants() {
  const count = await Restaurant.countDocuments();
  if (count === 0) {
    await Restaurant.insertMany(demoRestaurants);
    console.log('Demo restaurant listings seeded');
  }
}
module.exports = { seedRestaurants };

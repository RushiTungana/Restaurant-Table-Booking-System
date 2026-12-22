const Restaurant=require('../models/Restaurant');
const listings=[
['Deccan Table House','Hyderabad','Jubilee Hills','Telangana & Indian','Slow-cooked regional favourites'],
['Charminar Spice Courtyard','Hyderabad','Old City','Hyderabadi','Biryani, kebabs and heritage flavours'],
['Olive & Ember','Hyderabad','Banjara Hills','Mediterranean','Wood-fired plates and seasonal produce'],
['The Nizami Kitchen','Hyderabad','Gachibowli','Mughlai','Classic dum dishes and family dining'],
['Saffron Leaf Social','Hyderabad','Madhapur','Indian Fusion','Contemporary comfort food'],
['Lakeview Bistro','Hyderabad','Hussain Sagar','Cafe & Continental','Relaxed dining with lake-side inspiration'],
['The Garden Table','Hyderabad','Kondapur','Continental','A green, relaxed dining escape'],
['Copper Kettle Kitchen','Hyderabad','Kukatpally','Multi-cuisine','Comfort plates and signature drinks'],
['Coastal Curry Room','Visakhapatnam','MVP Colony','Andhra Coastal','Seafood and coastal Andhra meals'],
['Harbour & Hearth','Visakhapatnam','Beach Road','Continental','Modern plates and sunset dining'],
['The Eastern Spice Table','Visakhapatnam','Siripuram','Indian','Regional dishes and tandoor specials'],
['Blue Bay Kitchen','Visakhapatnam','Rushikonda','Seafood','Fresh coastal-inspired menu'],
['Vizag Garden Cafe','Visakhapatnam','Dwaraka Nagar','Cafe','Coffee, brunch and light meals'],
['Sailors Table','Visakhapatnam','Lawsons Bay','Multi-cuisine','Casual family dining near the coast'],
['The Bay Leaf Room','Visakhapatnam','Madhurawada','Indian Fusion','Modern regional flavours']];
async function seedRestaurants(){for(let i=0;i<listings.length;i++){const [name,city,area,cuisine,description]=listings[i];if(!await Restaurant.findOne({name,city}))await Restaurant.create({name,city,area,cuisine,description,image:'/images/table-thyme-hero.png',price:['₹₹','₹₹₹','₹₹'][i%3],rating:[4.7,4.5,4.6,4.4,4.8][i%5],capacity:30+(i%5)*10,isActive:true});}console.log('Restaurant listings checked and seeded');}
module.exports={seedRestaurants};

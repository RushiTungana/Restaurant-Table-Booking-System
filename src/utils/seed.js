const Restaurant=require('../models/Restaurant');
const MenuItem=require('../models/MenuItem');
const restaurantRows=[
 ["Deccan Table House", "Hyderabad", "Jubilee Hills", "Telangana & Indian", "Slow-cooked regional favourites", "₹850 for two"],
 ["Charminar Spice Courtyard", "Hyderabad", "Old City", "Hyderabadi", "Biryani, kebabs and heritage flavours", "₹700 for two"],
 ["Olive & Ember", "Hyderabad", "Banjara Hills", "Mediterranean", "Wood-fired plates and seasonal produce", "₹1,200 for two"],
 ["The Nizami Kitchen", "Hyderabad", "Gachibowli", "Mughlai", "Classic dum dishes and family dining", "₹950 for two"],
 ["Saffron Leaf Social", "Hyderabad", "Madhapur", "Indian Fusion", "Contemporary comfort food", "₹1,000 for two"],
 ["Lakeview Bistro", "Hyderabad", "Hussain Sagar", "Cafe & Continental", "Relaxed dining with lake-side inspiration", "₹750 for two"],
 ["The Garden Table", "Hyderabad", "Kondapur", "Continental", "A green, relaxed dining escape", "₹900 for two"],
 ["Copper Kettle Kitchen", "Hyderabad", "Kukatpally", "Multi-cuisine", "Comfort plates and signature drinks", "₹650 for two"],
 ["Coastal Curry Room", "Visakhapatnam", "MVP Colony", "Andhra Coastal", "Seafood and coastal Andhra meals", "₹800 for two"],
 ["Harbour & Hearth", "Visakhapatnam", "Beach Road", "Continental", "Modern plates and sunset dining", "₹1,100 for two"],
 ["The Eastern Spice Table", "Visakhapatnam", "Siripuram", "Indian", "Regional dishes and tandoor specials", "₹850 for two"],
 ["Blue Bay Kitchen", "Visakhapatnam", "Rushikonda", "Seafood", "Fresh coastal-inspired menu", "₹1,300 for two"],
 ["Vizag Garden Cafe", "Visakhapatnam", "Dwaraka Nagar", "Cafe", "Coffee, brunch and light meals", "₹550 for two"],
 ["Sailors Table", "Visakhapatnam", "Lawsons Bay", "Multi-cuisine", "Casual family dining near the coast", "₹750 for two"],
 ["The Bay Leaf Room", "Visakhapatnam", "Madhurawada", "Indian Fusion", "Modern regional flavours", "₹900 for two"]
];
const menuRows=[
 {name:"Hyderabadi Chicken Dum Biryani",price:299,category:"Biryani",isVeg:false,description:"Aromatic basmati layered with slow-cooked chicken and saffron.",image:"/images/menu/correct-hyderabadi-chicken-dum-biryani.webp",isAvailable:true,isSpecial:true},
 {name:"Hyderabadi Mutton Biryani",price:399,category:"Biryani",isVeg:false,description:"Traditional dum-cooked mutton with fragrant long-grain rice.",image:"/images/menu/correct-hyderabadi-mutton-biryani.webp",isAvailable:true,isSpecial:true},
 {name:"Butter Chicken",price:289,category:"Curries",isVeg:false,description:"Tandoor chicken in a silky tomato-butter gravy.",image:"/images/menu/correct-butter-chicken.webp",isAvailable:true,isSpecial:false},
 {name:"Paneer Butter Masala",price:259,category:"Curries",isVeg:true,description:"Paneer cubes in a creamy tomato and cashew sauce.",image:"/images/menu/correct-paneer-butter-masala.webp",isAvailable:true,isSpecial:false},
 {name:"Paneer Tikka",price:239,category:"Starters",isVeg:true,description:"Char-grilled paneer with peppers and mint chutney.",image:"/images/menu/correct-paneer-tikka.webp",isAvailable:true,isSpecial:true},
 {name:"Chicken 65",price:229,category:"Starters",isVeg:false,description:"Crisp spicy chicken bites with curry leaves.",image:"/images/menu/correct-chicken-65.webp",isAvailable:true,isSpecial:false},
 {name:"Tandoori Chicken Half",price:329,category:"Starters",isVeg:false,description:"Yogurt-marinated chicken roasted in the tandoor.",image:"/images/menu/correct-tandoori-chicken-half.webp",isAvailable:true,isSpecial:false},
 {name:"Masala Dosa",price:139,category:"South Indian",isVeg:true,description:"Crisp dosa with spiced potato and chutneys.",image:"/images/menu/correct-masala-dosa.webp",isAvailable:true,isSpecial:true},
 {name:"Andhra Meals",price:229,category:"South Indian",isVeg:true,description:"Traditional rice meal with seasonal curries and accompaniments.",image:"/images/menu/correct-andhra-meals.webp",isAvailable:true,isSpecial:false},
 {name:"Classic Margherita Pizza",price:349,category:"Italian",isVeg:true,description:"Tomato, mozzarella and fresh basil.",image:"/images/menu/correct-classic-margherita-pizza.webp",isAvailable:true,isSpecial:true},
 {name:"American Cheese Burger",price:329,category:"American",isVeg:false,description:"Grilled patty, cheddar, lettuce and house sauce.",image:"/images/menu/correct-american-cheese-burger.webp",isAvailable:true,isSpecial:false},
 {name:"Russian Salad",price:229,category:"Russian",isVeg:true,description:"Chilled vegetables and fruit in a creamy dressing.",image:"/images/menu/correct-russian-salad.webp",isAvailable:true,isSpecial:false},
 {name:"Chocolate Brownie with Ice Cream",price:189,category:"Desserts",isVeg:true,description:"Warm chocolate brownie with vanilla ice cream.",image:"/images/menu/correct-chocolate-brownie-with-ice-cream.webp",isAvailable:true,isSpecial:false},
 {name:"Gulab Jamun",price:99,category:"Desserts",isVeg:true,description:"Soft milk dumplings in cardamom syrup.",image:"/images/menu/standalone-gulab-jamun.webp",isAvailable:true,isSpecial:false}
];

async function seedRestaurants(){
 const validNames=restaurantRows.map(row=>row[0]);
 await Restaurant.updateMany({name:{$nin:validNames}},{isActive:false});
 for(let i=0;i<restaurantRows.length;i++){
  const [name,city,area,cuisine,description,price]=restaurantRows[i];
  const found=await Restaurant.findOne({name,city});
  if(!found) await Restaurant.create({name,city,area,cuisine,description,image:`/images/restaurants/restaurant-${String(i+1).padStart(2,'0')}.webp`,price,rating:[4.7,4.5,4.6,4.4,4.8][i%5],capacity:30+(i%5)*10,isActive:true});
  else {found.image=`/images/restaurants/restaurant-${String(i+1).padStart(2,'0')}.webp`;found.price=price;found.isActive=true;await found.save();}
 }
}
async function seedMenu(){
 await MenuItem.updateMany({name:{$nin:menuRows.map(x=>x.name)}},{isAvailable:false});
 for(const row of menuRows){
  const found=await MenuItem.findOne({name:row.name});
  if(!found) await MenuItem.create(row);
  else {found.price=row.price;found.category=row.category;found.description=row.description;found.image=row.image;found.isVeg=row.isVeg;found.isSpecial=row.isSpecial;await found.save();}
 }
}
module.exports={seedRestaurants,seedMenu};

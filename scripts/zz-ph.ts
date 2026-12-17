import "dotenv/config";
import { prisma } from "../src/lib/prisma";
const PH="https://example.com/placeholder";
async function main(){
 const ph=await prisma.recipe.findMany({where:{sourceUrl:PH},select:{id:true,title:true}});
 const plans=await prisma.weekPlan.findMany({select:{id:true,status:true,weekStart:true,dishes:{select:{recipeId:true}}}});
 console.log("placeholders",ph.length,"real",await prisma.recipe.count({where:{NOT:{sourceUrl:PH}}}));
 for(const p of plans) console.log("plan",p.id,p.status,p.weekStart.toISOString().slice(0,10),"uses placeholders:",p.dishes.filter(d=>ph.some(x=>x.id===d.recipeId)).length);
 const unused=await prisma.ingredient.findMany({where:{isStaple:false,recipes:{none:{recipe:{sourceUrl:{not:PH}}}}},select:{name:true}});
 console.log("ingredients only in placeholders:",unused.map(x=>x.name).join(", "));
}
main().finally(()=>prisma.$disconnect());

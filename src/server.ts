import "dotenv/config";import {app} from "./app";import {prisma} from "./db";
const server=app.listen(Number(process.env.PORT||4000),()=>console.log(`Multi-Talent API listening on http://localhost:${process.env.PORT||4000}`));
async function shutdown(){server.close(async()=>{await prisma.$disconnect();process.exit(0)})}process.on("SIGINT",shutdown);process.on("SIGTERM",shutdown);
